import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { adminAuth } from '../lib/firebase-admin.ts';
import { findUserByUid } from '../db/users.ts';

function getSessionSecret(): string {
  const secret = process.env['SESSION_SECRET'];
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET must be configured with at least 32 characters.');
  }
  return secret;
}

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
    .createHmac('sha256', getSessionSecret())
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
    .createHmac('sha256', getSessionSecret())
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

export function setSessionCookie(res: Response, token: string): void {
  res.cookie('gp_session', token, {
    httpOnly: true,
    secure: process.env['NODE_ENV'] === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie('gp_session', {
    httpOnly: true,
    secure: process.env['NODE_ENV'] === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

function readSessionCookie(req: Request): string | null {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return null;
  const entry = cookieHeader.split(';').map((part) => part.trim())
    .find((part) => part.startsWith('gp_session='));
  if (!entry) return null;
  try {
    return decodeURIComponent(entry.slice('gp_session='.length)) || null;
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
  const bearerToken =
    authHeader?.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : '';
  const token = bearerToken || readSessionCookie(req);

  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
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
