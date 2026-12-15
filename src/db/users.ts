import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  chatMessages,
  leads,
  socialPosts,
  userSettings,
  users,
} from './schema.ts';
import { INITIAL_LEADS, INITIAL_SOCIAL_POSTS } from '../data/growthPilotData.ts';
import {
  DEFAULT_GROWTHPILOT_SETTINGS,
  type GrowthPilotSettings,
} from '../types/settings.ts';

export type { GrowthPilotSettings };
export { DEFAULT_GROWTHPILOT_SETTINGS };

export async function findUserByUid(uid: string) {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error('findUserByUid failed:', error);
    throw new Error('Database lookup failed. Please try again.', { cause: error });
  }
}

export async function findUserByEmail(email: string) {
  try {
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error('findUserByEmail failed:', error);
    throw new Error('Database lookup failed. Please try again.', { cause: error });
  }
}

export async function upsertGoogleUser(
  uid: string,
  email: string,
  displayName: string
) {
  try {
    const normalizedEmail = email.toLowerCase();
    const [userRow] = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName: displayName || normalizedEmail.split('@')[0],
        authProvider: 'google',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          displayName: displayName || normalizedEmail.split('@')[0],
        },
      })
      .returning();

    await seedUserWorkspaceIfEmpty(userRow.id);
    return userRow;
  } catch (error) {
    // Log PostgreSQL's underlying error fields without exposing user credentials or tokens.
    const errorChain: Array<Record<string, unknown>> = [];
    let current: unknown = error;
    for (let depth = 0; depth < 5 && current; depth += 1) {
      if (current instanceof Error) {
        const dbError = current as Error & {
          code?: string;
          constraint?: string;
          detail?: string;
          table?: string;
          column?: string;
          cause?: unknown;
        };
        errorChain.push({
          name: dbError.name,
          message: dbError.message,
          code: dbError.code,
          constraint: dbError.constraint,
          detail: dbError.detail,
          table: dbError.table,
          column: dbError.column,
        });
        current = dbError.cause;
      } else if (typeof current === 'object') {
        const dbError = current as {
          message?: string;
          code?: string;
          constraint?: string;
          detail?: string;
          table?: string;
          column?: string;
          cause?: unknown;
        };
        errorChain.push({
          message: dbError.message,
          code: dbError.code,
          constraint: dbError.constraint,
          detail: dbError.detail,
          table: dbError.table,
          column: dbError.column,
        });
        current = dbError.cause;
      } else {
        errorChain.push({ message: String(current) });
        break;
      }
    }
    console.error('upsertGoogleUser failed (database diagnostics):', JSON.stringify(errorChain));
    throw new Error('Failed to sync Google account.', { cause: error });
  }
}

export async function createPasswordUser(params: {
  uid: string;
  email: string;
  displayName: string;
  passwordHash: string;
}) {
  try {
    const [userRow] = await db
      .insert(users)
      .values({
        uid: params.uid,
        email: params.email.toLowerCase(),
        displayName: params.displayName,
        passwordHash: params.passwordHash,
        authProvider: 'password',
      })
      .returning();

    await seedUserWorkspaceIfEmpty(userRow.id);
    return userRow;
  } catch (error) {
    console.error('createPasswordUser failed:', error);
    throw new Error('Failed to create user account.', { cause: error });
  }
}

export async function seedUserWorkspaceIfEmpty(userId: number) {
  try {
    await db.transaction(async (tx) => {
      // Serialize concurrent initial seeding for the same user (e.g., parallel Google login syncs)
      await tx.execute(sql`SELECT pg_advisory_xact_lock(${userId})`);

      const existingSettings = await tx
        .select({ id: userSettings.id })
        .from(userSettings)
        .where(eq(userSettings.userId, userId))
        .limit(1);

      if (existingSettings.length === 0) {
        await tx
          .insert(userSettings)
          .values({
            userId,
            settingsJson: DEFAULT_GROWTHPILOT_SETTINGS,
          })
          .onConflictDoNothing();
      }

      const existingLeads = await tx
        .select({ id: leads.id })
        .from(leads)
        .where(eq(leads.userId, userId))
        .limit(1);

      if (existingLeads.length === 0) {
        await tx.insert(leads).values(
          INITIAL_LEADS.map((l) => ({
            userId,
            externalId: l.id,
            name: l.name,
            role: l.role,
            company: l.company,
            email: l.email,
            region: l.region,
            channel: l.channel,
            stage: l.stage,
            dealValue: l.dealValue,
            aiScore: l.aiScore,
            intentSignal: l.intentSignal,
            engagementPts: l.engagementPts,
            fitPts: l.fitPts,
            recencyPts: l.recencyPts,
            nextFollowUp: l.nextFollowUp,
            autoFollowUpEnabled: l.autoFollowUpEnabled,
          }))
        );
      }

      const existingPosts = await tx
        .select({ id: socialPosts.id })
        .from(socialPosts)
        .where(eq(socialPosts.userId, userId))
        .limit(1);

      if (existingPosts.length === 0) {
        await tx.insert(socialPosts).values(
          INITIAL_SOCIAL_POSTS.map((p) => ({
            userId,
            platform: p.platform,
            title: p.title,
            caption: p.caption,
            scheduledDay: p.scheduledDay,
            scheduledTime: p.scheduledTime,
            status: p.status,
            predictedReach: p.predictedReach,
            campaign: p.campaign,
          }))
        );
      }
    });
  } catch (error) {
    console.error('seedUserWorkspaceIfEmpty failed:', error);
    throw new Error('Failed to initialize workspace.', { cause: error });
  }
}

export async function getUserSettings(userId: number): Promise<GrowthPilotSettings> {
  try {
    const rows = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1);
    if (!rows[0]) {
      return DEFAULT_GROWTHPILOT_SETTINGS;
    }
    const stored = rows[0].settingsJson as Partial<GrowthPilotSettings>;
    return {
      general: { ...DEFAULT_GROWTHPILOT_SETTINGS.general, ...(stored.general || {}) },
      aiBehavior: { ...DEFAULT_GROWTHPILOT_SETTINGS.aiBehavior, ...(stored.aiBehavior || {}) },
      appearance: { ...DEFAULT_GROWTHPILOT_SETTINGS.appearance, ...(stored.appearance || {}) },
      chatPreferences: {
        ...DEFAULT_GROWTHPILOT_SETTINGS.chatPreferences,
        ...(stored.chatPreferences || {}),
      },
      voiceAudio: { ...DEFAULT_GROWTHPILOT_SETTINGS.voiceAudio, ...(stored.voiceAudio || {}) },
      memoryHistory: {
        ...DEFAULT_GROWTHPILOT_SETTINGS.memoryHistory,
        ...(stored.memoryHistory || {}),
      },
      privacySecurity: {
        ...DEFAULT_GROWTHPILOT_SETTINGS.privacySecurity,
        ...(stored.privacySecurity || {}),
      },
      advancedSettings: {
        ...DEFAULT_GROWTHPILOT_SETTINGS.advancedSettings,
        ...(stored.advancedSettings || {}),
      },
    };
  } catch (error) {
    console.error('getUserSettings failed:', error);
    throw new Error('Failed to load settings.', { cause: error });
  }
}

export async function updateUserSettings(
  userId: number,
  settings: GrowthPilotSettings
) {
  try {
    await db
      .insert(userSettings)
      .values({
        userId,
        settingsJson: settings,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: userSettings.userId,
        set: {
          settingsJson: settings,
          updatedAt: new Date(),
        },
      });
    return settings;
  } catch (error) {
    console.error('updateUserSettings failed:', error);
    throw new Error('Failed to save settings.', { cause: error });
  }
}

export async function getUserLeads(userId: number) {
  try {
    const rows = await db
      .select()
      .from(leads)
      .where(eq(leads.userId, userId))
      .orderBy(desc(leads.id));
    const seenIds = new Set<string>();
    const uniqueRows = rows.filter((r) => {
      if (seenIds.has(r.externalId)) return false;
      seenIds.add(r.externalId);
      return true;
    });
    return uniqueRows.map((r) => ({
      id: r.externalId,
      dbId: r.id,
      name: r.name,
      role: r.role,
      company: r.company,
      email: r.email,
      region: r.region as 'USA' | 'Canada' | 'Europe' | 'Japan',
      channel: r.channel as 'LinkedIn' | 'Organic Search' | 'Email Outreach' | 'Paid Social',
      stage: r.stage as 'New' | 'Contacted' | 'Qualified' | 'Proposal',
      dealValue: r.dealValue,
      aiScore: r.aiScore,
      intentSignal: r.intentSignal,
      engagementPts: r.engagementPts,
      fitPts: r.fitPts,
      recencyPts: r.recencyPts,
      nextFollowUp: r.nextFollowUp,
      autoFollowUpEnabled: r.autoFollowUpEnabled,
    }));
  } catch (error) {
    console.error('getUserLeads failed:', error);
    throw new Error('Failed to load leads.', { cause: error });
  }
}

export async function createUserLead(
  userId: number,
  input: {
    externalId: string;
    name: string;
    role: string;
    company: string;
    email: string;
    region: string;
    channel: string;
    stage: string;
    dealValue: number;
    aiScore: number;
    intentSignal: string;
    engagementPts: number;
    fitPts: number;
    recencyPts: number;
    nextFollowUp: string;
    autoFollowUpEnabled: boolean;
  }
) {
  try {
    const [row] = await db
      .insert(leads)
      .values({ userId, ...input })
      .returning();
    return row;
  } catch (error) {
    console.error('createUserLead failed:', error);
    throw new Error('Failed to create lead.', { cause: error });
  }
}

export async function updateUserLead(
  userId: number,
  externalId: string,
  patch: { stage?: string; autoFollowUpEnabled?: boolean }
) {
  try {
    const [row] = await db
      .update(leads)
      .set(patch)
      .where(and(eq(leads.userId, userId), eq(leads.externalId, externalId)))
      .returning();
    return row || null;
  } catch (error) {
    console.error('updateUserLead failed:', error);
    throw new Error('Failed to update lead.', { cause: error });
  }
}

export async function getUserSocialPosts(userId: number) {
  try {
    const rows = await db
      .select()
      .from(socialPosts)
      .where(eq(socialPosts.userId, userId))
      .orderBy(desc(socialPosts.id));
    return rows.map((r) => ({
      id: String(r.id),
      platform: r.platform as 'LinkedIn' | 'X' | 'Instagram' | 'YouTube',
      title: r.title,
      caption: r.caption,
      scheduledDay: r.scheduledDay as 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat',
      scheduledTime: r.scheduledTime as '9am' | '11am' | '2pm' | '4pm' | '5pm',
      status: r.status as 'Published' | 'Scheduled' | 'Draft',
      predictedReach: r.predictedReach,
      campaign: r.campaign,
    }));
  } catch (error) {
    console.error('getUserSocialPosts failed:', error);
    throw new Error('Failed to load social posts.', { cause: error });
  }
}

export async function createUserSocialPost(
  userId: number,
  input: {
    platform: string;
    title: string;
    caption: string;
    scheduledDay: string;
    scheduledTime: string;
    status: string;
    predictedReach: string;
    campaign: string;
  }
) {
  try {
    const [row] = await db
      .insert(socialPosts)
      .values({ userId, ...input })
      .returning();
    return row;
  } catch (error) {
    console.error('createUserSocialPost failed:', error);
    throw new Error('Failed to schedule post.', { cause: error });
  }
}

export async function updateUserSocialPostStatus(
  userId: number,
  postId: number,
  status: string
) {
  try {
    const [row] = await db
      .update(socialPosts)
      .set({ status })
      .where(and(eq(socialPosts.userId, userId), eq(socialPosts.id, postId)))
      .returning();
    return row || null;
  } catch (error) {
    console.error('updateUserSocialPostStatus failed:', error);
    throw new Error('Failed to update post status.', { cause: error });
  }
}

export async function getUserChatMessages(userId: number) {
  try {
    const rows = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(chatMessages.id);
    return rows.map((r) => ({
      id: String(r.id),
      role: r.role as 'user' | 'assistant',
      content: r.content,
      createdAt: r.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('getUserChatMessages failed:', error);
    throw new Error('Failed to load chat history.', { cause: error });
  }
}

export async function saveUserChatMessage(
  userId: number,
  role: 'user' | 'assistant',
  content: string
) {
  try {
    const [row] = await db
      .insert(chatMessages)
      .values({ userId, role, content })
      .returning();
    return {
      id: String(row.id),
      role: row.role as 'user' | 'assistant',
      content: row.content,
      createdAt: row.createdAt.toISOString(),
    };
  } catch (error) {
    console.error('saveUserChatMessage failed:', error);
    throw new Error('Failed to save chat message.', { cause: error });
  }
}

export async function clearUserChatMessages(userId: number) {
  try {
    await db.delete(chatMessages).where(eq(chatMessages.userId, userId));
  } catch (error) {
    console.error('clearUserChatMessages failed:', error);
    throw new Error('Failed to clear chat history.', { cause: error });
  }
}
