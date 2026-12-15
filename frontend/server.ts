
import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { adminAuth } from './src/lib/firebase-admin.ts';
import {
  AuthRequest,
  requireAuth,
  signSessionToken,
  setSessionCookie,
  clearSessionCookie,
} from './src/middleware/auth.ts';
import {
  clearUserChatMessages,
  createPasswordUser,
  createUserLead,
  createUserSocialPost,
  findUserByEmail,
  getUserChatMessages,
  getUserLeads,
  getUserSettings,
  getUserSocialPosts,
  GrowthPilotSettings,
  saveUserChatMessage,
  updateUserLead,
  updateUserSettings,
  updateUserSocialPostStatus,
  upsertGoogleUser,
} from './src/db/users.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
};

function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [salt, keyHex] = storedHash.split(':');
    if (!salt || !keyHex) {
      resolve(false);
      return;
    }
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      else {
        const keyBuf = Buffer.from(keyHex, 'hex');
        if (keyBuf.length !== derivedKey.length) resolve(false);
        else resolve(crypto.timingSafeEqual(keyBuf, derivedKey));
      }
    });
  });
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  // Permit the Capacitor Android WebView to call the Railway API directly.
  // The website remains same-origin; only known local app origins are allowed.
  const capacitorOrigins = new Set([
    'https://localhost',
    'http://localhost',
    'capacitor://localhost',
  ]);
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && capacitorOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });
  app.use(express.json({ limit: '1mb' }));
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Fail fast rather than issuing sessions that break after a restart.
  if (!process.env['SESSION_SECRET'] || process.env['SESSION_SECRET'].length < 32) {
    throw new Error('Set SESSION_SECRET to a stable random value of at least 32 characters.');
  }

  // --- Protected FastAPI AI proxy ---
  app.post('/api/ai/score-lead', requireAuth, async (req, res) => {
    try {
      const serviceSecret = process.env['FASTAPI_SERVICE_SECRET'];
      const fastApiUrl = process.env['FASTAPI_BASE_URL'];

      if (!serviceSecret || !fastApiUrl) {
        res.status(503).json({
          error: 'AI service configuration is missing.',
        });
        return;
      }

      const {
        budget,
        interest,
        enquiry_count,
        engagement_points = 0,
        fit_points = 0,
        recency_points = 0,
      } = req.body || {};

      const numericValues = [
        budget,
        enquiry_count,
        engagement_points,
        fit_points,
        recency_points,
      ];

      const validNumbers = numericValues.every(
        (value) =>
          typeof value === 'number' &&
          Number.isFinite(value) &&
          value >= 0
      );

      if (
        !validNumbers ||
        typeof interest !== 'string' ||
        !Number.isInteger(enquiry_count)
      ) {
        res.status(400).json({
          error: 'Invalid lead-scoring input.',
        });
        return;
      }

      const scoringData = {
        budget,
        interest,
        enquiry_count,
        engagement_points,
        fit_points,
        recency_points,
      };

      const response = await fetch(
        `${fastApiUrl.replace(/\/$/, '')}/internal/ai/score-lead`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Service-Token': serviceSecret,
          },
          body: JSON.stringify(scoringData),
        }
      );

      const result = await response.json();
      res.status(response.status).json(result);
    } catch (error) {
      console.error('FastAPI scoring request failed:', error);
      res.status(502).json({
        error: 'Could not reach the AI scoring service.',
      });
    }
  });

  // --- Auth Endpoints ---
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, displayName } = req.body || {};
      if (
        typeof email !== 'string' ||
        !email.includes('@') ||
        typeof password !== 'string' ||
        password.length < 6
      ) {
        res.status(400).json({
          error: 'Please enter a valid email and a password of at least 6 characters.',
        });
        return;
      }

      const cleanEmail = email.trim().toLowerCase();
      const existing = await findUserByEmail(cleanEmail);
      if (existing) {
        res.status(409).json({
          error: 'An account with this email already exists. Please sign in.',
        });
        return;
      }

      const passwordHash = await hashPassword(password);
      const uid = `local:${crypto.randomUUID()}`;
      const cleanName =
        typeof displayName === 'string' && displayName.trim()
          ? displayName.trim()
          : cleanEmail.split('@')[0];

      const userRow = await createPasswordUser({
        uid,
        email: cleanEmail,
        displayName: cleanName,
        passwordHash,
      });

      const token = signSessionToken({
        userId: userRow.id,
        uid: userRow.uid,
        email: userRow.email,
      });

      setSessionCookie(res, token);
      res.status(201).json({
        token,
        user: {
          uid: userRow.uid,
          email: userRow.email,
          displayName: userRow.displayName,
          authProvider: userRow.authProvider,
        },
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({ error: 'Unable to create account right now.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body || {};
      if (typeof email !== 'string' || typeof password !== 'string') {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const cleanEmail = email.trim().toLowerCase();
      const userRow = await findUserByEmail(cleanEmail);
      if (!userRow || !userRow.passwordHash) {
        res.status(401).json({
          error:
            userRow && userRow.authProvider === 'google'
              ? 'This email uses Google Sign-In. Click "Continue with Google".'
              : 'Invalid email or password.',
        });
        return;
      }

      const valid = await verifyPassword(password, userRow.passwordHash);
      if (!valid) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = signSessionToken({
        userId: userRow.id,
        uid: userRow.uid,
        email: userRow.email,
      });

      setSessionCookie(res, token);
      res.json({
        token,
        user: {
          uid: userRow.uid,
          email: userRow.email,
          displayName: userRow.displayName,
          authProvider: userRow.authProvider,
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Unable to sign in right now.' });
    }
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearSessionCookie(res);
    res.status(204).end();
  });

  app.post('/api/auth/google-sync', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Missing Google ID token.' });
        return;
      }
      const token = authHeader.slice('Bearer '.length).trim();
      const decoded = await adminAuth.verifyIdToken(token);
      const email = decoded.email || `${decoded.uid}@google.local`;
      const displayName = decoded.name || email.split('@')[0];

      const userRow = await upsertGoogleUser(decoded.uid, email, displayName);
      res.json({
        user: {
          uid: userRow.uid,
          email: userRow.email,
          displayName: userRow.displayName,
          authProvider: userRow.authProvider,
        },
      });
    } catch (error) {
      console.error('Google sync error:', error);
      res.status(401).json({ error: 'Could not verify Google authentication.' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.authUser });
  });

  // --- Protected User Settings Endpoints ---
  app.get('/api/settings', requireAuth, async (req: AuthRequest, res) => {
    try {
      const settings = await getUserSettings(req.authUser!.userId);
      res.json({ settings });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to load settings.',
      });
    }
  });

  app.put('/api/settings', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { settings } = req.body || {};
      if (!settings || typeof settings !== 'object') {
        res.status(400).json({ error: 'Invalid settings payload.' });
        return;
      }
      const saved = await updateUserSettings(
        req.authUser!.userId,
        settings as GrowthPilotSettings
      );
      res.json({ settings: saved });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to save settings.',
      });
    }
  });

  // --- Protected Leads Endpoints ---
  app.get('/api/leads', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await getUserLeads(req.authUser!.userId);
      res.json({ leads: rows });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to load leads.',
      });
    }
  });

  app.post('/api/leads', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body || {};
      if (!body.name || !body.company) {
        res.status(400).json({ error: 'Lead name and company are required.' });
        return;
      }
      const externalId = `LD-${Math.floor(1050 + Math.random() * 8900)}`;
      const created = await createUserLead(req.authUser!.userId, {
        externalId,
        name: String(body.name),
        role: String(body.role || 'Growth Lead'),
        company: String(body.company),
        email: String(body.email || 'contact@company.com'),
        region: String(body.region || 'USA'),
        channel: String(body.channel || 'LinkedIn'),
        stage: String(body.stage || 'New'),
        dealValue: Number(body.dealValue) || 25000,
        aiScore: Number(body.aiScore) || 81,
        intentSignal: String(
          body.intentSignal || 'Inbound workspace signup · Pricing overview viewed'
        ),
        engagementPts: Number(body.engagementPts) || 31,
        fitPts: Number(body.fitPts) || 28,
        recencyPts: Number(body.recencyPts) || 22,
        nextFollowUp: String(body.nextFollowUp || 'Tomorrow, 10:00 AM'),
        autoFollowUpEnabled: Boolean(body.autoFollowUpEnabled ?? true),
      });
      res.status(201).json({
        lead: {
          ...created,
          id: created.externalId,
        },
      });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to create lead.',
      });
    }
  });

  app.patch('/api/leads/:externalId', requireAuth, async (req: AuthRequest, res) => {
    try {
      const externalId = String(req.params.externalId || '');
      const { stage, autoFollowUpEnabled } = req.body || {};
      const patch: { stage?: string; autoFollowUpEnabled?: boolean } = {};
      if (typeof stage === 'string') patch.stage = stage;
      if (typeof autoFollowUpEnabled === 'boolean') {
        patch.autoFollowUpEnabled = autoFollowUpEnabled;
      }
      const updated = await updateUserLead(req.authUser!.userId, externalId, patch);
      if (!updated) {
        res.status(404).json({ error: 'Lead not found.' });
        return;
      }
      res.json({ lead: { ...updated, id: updated.externalId } });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to update lead.',
      });
    }
  });

  // --- Protected Social Posts Endpoints ---
  app.get('/api/posts', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rows = await getUserSocialPosts(req.authUser!.userId);
      res.json({ posts: rows });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to load social posts.',
      });
    }
  });

  app.post('/api/posts', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body || {};
      if (!body.title) {
        res.status(400).json({ error: 'Post title is required.' });
        return;
      }
      const row = await createUserSocialPost(req.authUser!.userId, {
        platform: String(body.platform || 'LinkedIn'),
        title: String(body.title),
        caption: String(body.caption || ''),
        scheduledDay: String(body.scheduledDay || 'Wed'),
        scheduledTime: String(body.scheduledTime || '9am'),
        status: String(body.status || 'Scheduled'),
        predictedReach: String(body.predictedReach || '9.8k impressions'),
        campaign: String(body.campaign || 'Organic Growth'),
      });
      res.status(201).json({
        post: {
          ...row,
          id: String(row.id),
        },
      });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to create post.',
      });
    }
  });

  app.patch('/api/posts/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const postId = Number(req.params.id);
      const { status } = req.body || {};
      if (!Number.isFinite(postId) || typeof status !== 'string') {
        res.status(400).json({ error: 'Invalid post status update.' });
        return;
      }
      const updated = await updateUserSocialPostStatus(
        req.authUser!.userId,
        postId,
        status
      );
      if (!updated) {
        res.status(404).json({ error: 'Post not found.' });
        return;
      }
      res.json({ post: { ...updated, id: String(updated.id) } });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to update post.',
      });
    }
  });

  // --- Local Guest Gemini Chat (no account or private DB access) ---
  app.post('/api/chat/guest-ask', async (req, res) => {
    try {
      const {
        message,
        activeWorkspaceName,
        recentMessages,
        modelTier,
        responseStyle,
        assistantMode,
        customSystemPrompt,
        thinkingDepth,
      } = req.body || {};

      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Please enter a question for GrowthPilot AI.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Gemini API key is not configured. Live AI answers are unavailable until GEMINI_API_KEY is added to Railway.',
        });
        return;
      }

      const allowedModels = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];
      const selectedModel = allowedModels.includes(modelTier) ? modelTier : 'gemini-4-hydrogen';
      const styleGuidance =
        responseStyle === 'Concise'
          ? 'Keep responses crisp, structured, and under 120 words using clean bullet points.'
          : responseStyle === 'Detailed Executive'
          ? 'Provide thorough strategic analysis, quantitative reasoning, and step-by-step execution guidance.'
          : 'Be clear, practical, and balanced with actionable recommendations.';
      const modeGuidance =
        assistantMode === 'Business Growth Pilot'
          ? 'Act as GrowthPilot AI, an expert Business Growth & Marketing Automation strategist.'
          : 'Act as a helpful, accurate general-purpose assistant.';
      const systemInstruction = `${modeGuidance}
${styleGuidance}
Guest mode: You do not have access to private database records, live leads, or synced workspace metrics. Never claim that you checked or retrieved private workspace data. You may use the workspace name as context: ${String(activeWorkspaceName || 'Guest Workspace').slice(0, 100)}.
Custom User Direction: ${typeof customSystemPrompt === 'string' ? customSystemPrompt.slice(0, 1500) : ''}`;

      const safeHistory = Array.isArray(recentMessages)
        ? recentMessages.slice(-12).filter((item: any) =>
            item && (item.role === 'user' || item.role === 'assistant') &&
            typeof item.content === 'string'
          ).map((item: any) => `${item.role === 'user' ? 'User' : 'Assistant'}: ${item.content.slice(0, 4000)}`)
        : [];
      const prompt = [
        ...safeHistory,
        `User: ${message.trim().slice(0, 4000)}`,
      ].join('\n');

      const thinkingLevelMap: Record<string, ThinkingLevel> = {
        LOW: ThinkingLevel.LOW,
        MEDIUM: ThinkingLevel.MEDIUM,
        HIGH: ThinkingLevel.HIGH,
      };

      res.status(200);
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders();

      let answer = '';
      const stream = await ai.models.generateContentStream({
        model: selectedModel,
        contents: prompt,
        config: {
          systemInstruction,
          ...(selectedModel === 'gemini-4-hydrogen'
            ? { thinkingConfig: { thinkingLevel: thinkingLevelMap[thinkingDepth] || ThinkingLevel.LOW } }
            : {}),
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text || '';
        if (text) {
          answer += text;
          if (!res.destroyed) {
            res.write(`data: ${JSON.stringify({ type: 'chunk', text })}\n\n`);
          }
        }
      }

      if (!answer.trim()) {
        answer = 'I could not generate a response for that question. Please try rephrasing.';
        if (!res.destroyed) res.write(`data: ${JSON.stringify({ type: 'chunk', text: answer })}\n\n`);
      }

      const now = new Date().toISOString();
      const userMessage: ChatMessage = {
        id: `guest-u-${Date.now()}`,
        role: 'user',
        content: message.trim(),
        createdAt: now,
      };
      const assistantMessage: ChatMessage = {
        id: `guest-a-${Date.now() + 1}`,
        role: 'assistant',
        content: answer,
        createdAt: new Date().toISOString(),
      };

      if (!res.destroyed) {
        res.write(`data: ${JSON.stringify({
          type: 'done',
          userMessage,
          assistantMessage,
          modelUsed: selectedModel,
          groundedInDatabase: false,
        })}\n\n`);
        res.end();
      }
    } catch (error: unknown) {
      console.error('Guest Gemini chat error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to reach Gemini AI.';
      if (res.headersSent) {
        if (!res.destroyed) {
          res.write(`data: ${JSON.stringify({ type: 'error', error: errorMessage })}\n\n`);
          res.end();
        }
      } else {
        res.status(500).json({ error: errorMessage });
      }
    }
  });

  // --- Protected Gemini AI Chat Assistant Endpoints ---
  app.get('/api/chat', requireAuth, async (req: AuthRequest, res) => {
    try {
      const messages = await getUserChatMessages(req.authUser!.userId);
      res.json({ messages });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to load chat history.',
      });
    }
  });

  app.delete('/api/chat', requireAuth, async (req: AuthRequest, res) => {
    try {
      await clearUserChatMessages(req.authUser!.userId);
      res.json({ cleared: true });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to clear chat history.',
      });
    }
  });

  // --- Gemini Streaming Chat Endpoint ---
  app.post('/api/chat/ask', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { message, activeWorkspaceName } = req.body || {};

      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({
          error: 'Please enter a question for GrowthPilot AI.',
        });
        return;
      }

      const ai = getGeminiClient();

      if (!ai) {
        res.status(503).json({
          error:
            'Gemini API key is not configured. Add GEMINI_API_KEY in Settings -> Secrets to enable live AI answers.',
        });
        return;
      }

      const userId = req.authUser!.userId;
      const settings = await getUserSettings(userId);
      const userLeads = await getUserLeads(userId);
      const userPosts = await getUserSocialPosts(userId);

      const history = settings.memoryHistory.saveChatHistory
        ? await getUserChatMessages(userId)
        : [];

      const totalPipeline = userLeads.reduce(
        (sum, l) => sum + l.dealValue,
        0
      );

      const avgScore = userLeads.length
        ? Math.round(
            userLeads.reduce((sum, l) => sum + l.aiScore, 0) /
              userLeads.length
          )
        : 0;

      const topLeads = [...userLeads]
        .sort((a, b) => b.aiScore - a.aiScore)
        .slice(0, 5)
        .map(
          (l) =>
            `- ${l.name} (${l.company}, ${l.region}): Stage=${l.stage}, AI Score=${l.aiScore}/100, Deal=$${l.dealValue.toLocaleString()}, Intent="${l.intentSignal}"`
        )
        .join('\n');

      const postsSummary = userPosts
        .slice(0, 5)
        .map(
          (p) =>
            `- [${p.platform}] "${p.title}" (${p.scheduledDay} ${p.scheduledTime}, ${p.status})`
        )
        .join('\n');

      const groundedInDatabase =
        settings.aiBehavior.groundingWithWorkspaceData &&
        settings.memoryHistory.rememberBusinessContext;

      const workspaceContext = groundedInDatabase
        ? `\nLIVE USER POSTGRESQL WORKSPACE DATA (Private to ${req.authUser!.displayName}):
- Active Workspace: ${activeWorkspaceName || settings.general.workspaceTitle}
- Total Tracked Leads: ${userLeads.length}
- Active Pipeline Value: $${totalPipeline.toLocaleString()}
- Average AI Lead Score: ${avgScore}/100
- Top Leads:\n${topLeads || 'No leads yet.'}
- Scheduled Social Queue:\n${postsSummary || 'No scheduled posts yet.'}\n`
        : '';

      const styleGuidance =
        settings.aiBehavior.responseStyle === 'Concise'
          ? 'Keep responses crisp, structured, and under 120 words using clean bullet points.'
          : settings.aiBehavior.responseStyle === 'Detailed Executive'
          ? 'Provide thorough strategic analysis, quantitative reasoning, and step-by-step execution guidance.'
          : 'Be clear, practical, and balanced with actionable recommendations.';

      const modeGuidance =
        settings.chatPreferences.assistantMode === 'Business Growth Pilot'
          ? 'Act as GrowthPilot AI, an expert Business Growth & Marketing Automation strategist helping verify pipeline metrics, lead scoring, follow-ups, and campaign ROI.'
          : 'Act as a helpful, accurate general-purpose assistant inside GrowthPilot AI.';

      const systemInstruction = `${modeGuidance}
${styleGuidance}
${settings.chatPreferences.citeLiveMetrics ? 'When referencing leads, scores, or pipeline figures, cite the exact live workspace numbers provided below.' : ''}
Custom User Direction: ${settings.aiBehavior.customSystemPrompt}
${workspaceContext}`;

      const windowSize = Math.max(
        2,
        Math.min(24, settings.memoryHistory.contextWindowMessages || 12)
      );

      const recentTurns = history
        .slice(-windowSize)
        .map(
          (m) =>
            `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`
        )
        .join('\n');

      const promptWithHistory = recentTurns
        ? `Previous conversation context:\n${recentTurns}\n\nCurrent User Question: ${message.trim()}`
        : message.trim();

      const selectedModel =
        settings.aiBehavior.modelTier || 'gemini-4-hydrogen';

      const thinkingLevelMap: Record<string, ThinkingLevel> = {
        LOW: ThinkingLevel.LOW,
        MEDIUM: ThinkingLevel.MEDIUM,
        HIGH: ThinkingLevel.HIGH,
      };

      // Send streaming headers.
      res.status(200);
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders();

      let answer = '';

      const stream = await ai.models.generateContentStream({
        model: selectedModel,
        contents: promptWithHistory,
        config: {
          systemInstruction,
          ...(selectedModel === 'gemini-4-hydrogen'
            ? {
                thinkingConfig: {
                  thinkingLevel:
                    thinkingLevelMap[settings.aiBehavior.thinkingDepth] ||
                    ThinkingLevel.LOW,
                },
              }
            : {}),
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text || '';

        if (text) {
          answer += text;

          if (!res.destroyed) {
            res.write(
              `data: ${JSON.stringify({
                type: 'chunk',
                text,
              })}\n\n`
            );
          }
        }
      }

      if (!answer.trim()) {
        answer =
          'I could not generate a response for that question. Please try rephrasing.';

        if (!res.destroyed) {
          res.write(
            `data: ${JSON.stringify({
              type: 'chunk',
              text: answer,
            })}\n\n`
          );
        }
      }

      const now = new Date().toISOString();

      // Explicit shared type fixes the two TypeScript assignment errors.
      let savedUserMsg: ChatMessage = {
        id: `temp-u-${Date.now()}`,
        role: 'user',
        content: message.trim(),
        createdAt: now,
      };

      let savedAssistantMsg: ChatMessage = {
        id: `temp-a-${Date.now() + 1}`,
        role: 'assistant',
        content: answer,
        createdAt: new Date().toISOString(),
      };

      if (settings.memoryHistory.saveChatHistory) {
        savedUserMsg = await saveUserChatMessage(
          userId,
          'user',
          message.trim()
        );

        savedAssistantMsg = await saveUserChatMessage(
          userId,
          'assistant',
          answer
        );
      }

      if (!res.destroyed) {
        res.write(
          `data: ${JSON.stringify({
            type: 'done',
            userMessage: savedUserMsg,
            assistantMessage: savedAssistantMsg,
            modelUsed: selectedModel,
            groundedInDatabase,
          })}\n\n`
        );

        res.end();
      }
    } catch (error: unknown) {
      console.error('Gemini streaming chat error:', error);

      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to reach Gemini AI.';

      if (res.headersSent) {
        if (!res.destroyed) {
          res.write(
            `data: ${JSON.stringify({
              type: 'error',
              error: errorMessage,
            })}\n\n`
          );
          res.end();
        }
      } else {
        res.status(502).json({ error: errorMessage });
      }
    }
  });

  // --- Vite / Static Frontend Serving ---
  const isProd = process.env['NODE_ENV'] === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Match the Railway public domain's configured target port.
  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`GrowthPilot server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
