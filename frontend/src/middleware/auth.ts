import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { adminAuth } from '../lib/firebase-admin.ts';
import { findUserByUid } from '../db/users.ts';

// Ephemeral fallback secret per process if SESSION_SECRET is not set
const RUNTIME_SESSION_SECRET =
  process.env['SESSION_SECRET'] || crypto.randomBytes(32).toString('hex');

export interface AuthenticatedPrincipal {
  userId: number;
  uid: string;
  email: string;
  displayName: string;
  authProvider: string;
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedPrincipal;
}

export function signSessionToken(payload: {
  userId: number;
  uid: string;
  email: string;
}): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7; // 7 days
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', RUNTIME_SESSION_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${sig}`;
}

export function verifySessionToken(token: string): {
  userId: number;
  uid: string;
  email: string;
} | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', RUNTIME_SESSION_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      userId: Number(parsed.userId),
      uid: String(parsed.uid),
      email: String(parsed.email),
    };
  } catch {
    return null;
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Empty token.' });
    return;
  }

  // 1. Check GrowthPilot signed session token (Email/Password accounts)
  const localClaims = verifySessionToken(token);
  if (localClaims) {
    try {
      const userRow = await findUserByUid(localClaims.uid);
      if (!userRow) {
        res.status(401).json({ error: 'Account session is no longer valid.' });
        return;
      }
      req.authUser = {
        userId: userRow.id,
        uid: userRow.uid,
        email: userRow.email,
        displayName: userRow.displayName,
        authProvider: userRow.authProvider,
      };
      next();
      return;
    } catch (err) {
      console.error('Session lookup failed:', err);
      res.status(500).json({ error: 'Failed to verify session.' });
      return;
    }
  }

  // 2. Fallback to Firebase ID Token verification (Google Sign-In)
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const userRow = await findUserByUid(decoded.uid);
    if (!userRow) {
      res.status(401).json({ error: 'Google account not synced yet. Please re-sign in.' });
      return;
    }
    req.authUser = {
      userId: userRow.id,
      uid: userRow.uid,
      email: userRow.email,
      displayName: userRow.displayName,
      authProvider: userRow.authProvider,
    };
    next();
    return;
  } catch (err) {
    console.error('Token verification failed:', err);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired session token.' });
  }
};
