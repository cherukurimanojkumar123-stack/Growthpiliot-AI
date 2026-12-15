import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { auth } from './firebase';
import { LeadRecord, SocialPost } from '../data/growthPilotData';
import type { GrowthPilotSettings } from '../types/settings';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  authProvider: string;
}

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

// Keep non-Firebase Bearer token strictly in JS memory (never localStorage)
let inMemorySessionToken: string | null = null;

export function setInMemorySessionToken(token: string | null) {
  inMemorySessionToken = token;
}

export function getInMemorySessionToken(): string | null {
  return inMemorySessionToken;
}

function resolveApiUrl(url: string): string {
  return Capacitor.isNativePlatform()
    ? new URL(url, 'https://growthpiliot-ai-production.up.railway.app').toString()
    : url;
}

function resolveApiUrl(url: string): string {
  return Capacitor.isNativePlatform()
    ? new URL(url, 'https://growthpiliot-ai-production.up.railway.app').toString()
    : url;
}

async function resolveBearerToken(): Promise<string | null> {
  if (Capacitor.isNativePlatform()) {
    const { user } = await FirebaseAuthentication.getCurrentUser();
    if (user) {
      const { token } = await FirebaseAuthentication.getIdToken();
      if (token) return token;
    }
  }

  if (inMemorySessionToken) {
    return inMemorySessionToken;
  }
  await auth.authStateReady();
  if (auth.currentUser) {
    return auth.currentUser.getIdToken();
  }
  return null;
}

export async function apiFetch<T>(
  url: string,
  init: RequestInit = {}
): Promise<T> {
  const token = await resolveBearerToken();
  const headers = new Headers(init.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(resolveApiUrl(url), { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

// Streaming API helper for live chatbot responses
export async function apiFetchStream(
  url: string,
  init: RequestInit = {}
): Promise<Response> {
  const token = await resolveBearerToken();
  const headers = new Headers(init.headers);

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Capacitor's Android WebView has a local origin, so relative API paths
  // would point at the app shell instead of the Railway backend.
  const res = await fetch(resolveApiUrl(url), { ...init, headers });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  if (!res.body) {
    throw new Error('Streaming response is not available.');
  }

  return res;
}

export async function registerWithEmail(params: {
  displayName: string;
  email: string;
  password: string;
}) {
  const res = await fetch(resolveApiUrl('/api/auth/register'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Sign up failed.');
  setInMemorySessionToken(data.token ?? null);
  return data.user as AuthUser;
}

export async function loginWithEmail(params: {
  email: string;
  password: string;
}) {
  const res = await fetch(resolveApiUrl('/api/auth/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Sign in failed.');
  setInMemorySessionToken(data.token);
  return data.user as AuthUser;
}

let googleSyncInFlight: Promise<AuthUser> | null = null;

export async function syncGoogleSession(nativeIdToken?: string) {
  if (googleSyncInFlight) return googleSyncInFlight;
  googleSyncInFlight = (async () => {
    let idToken = nativeIdToken;
    if (!idToken) {
      await auth.authStateReady();
      const user = auth.currentUser;
      if (!user) throw new Error('No Google user signed in.');
      idToken = await user.getIdToken();
    }

    const res = await fetch(resolveApiUrl('/api/auth/google-sync'), {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Google sync failed.');
    if (nativeIdToken) setInMemorySessionToken(nativeIdToken);
    return data.user as AuthUser;
  })().finally(() => {
    googleSyncInFlight = null;
  });
  return googleSyncInFlight;
}

export async function fetchWorkspaceBundle() {
  const [settingsRes, leadsRes, postsRes, chatRes] = await Promise.all([
    apiFetch<{ settings: GrowthPilotSettings }>('/api/settings'),
    apiFetch<{ leads: LeadRecord[] }>('/api/leads'),
    apiFetch<{ posts: SocialPost[] }>('/api/posts'),
    apiFetch<{ messages: ChatMessageItem[] }>('/api/chat'),
  ]);
  return {
    settings: settingsRes.settings,
    leads: leadsRes.leads,
    posts: postsRes.posts,
    messages: chatRes.messages,
  };
}
