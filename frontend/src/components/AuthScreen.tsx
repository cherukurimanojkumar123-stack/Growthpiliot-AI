import React, { useState } from 'react';
import { Lock, Mail, User, ArrowRight, ShieldCheck, Chrome } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';
import {
  AuthUser,
  loginWithEmail,
  registerWithEmail,
  syncGoogleSession,
} from '../lib/apiClient';

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
  onContinuePreview?: () => void;
  isModal?: boolean;
  onCloseModal?: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onAuthenticated,
  onContinuePreview,
  isModal = false,
  onCloseModal,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const user =
        mode === 'signup'
          ? await registerWithEmail({ displayName, email, password })
          : await loginWithEmail({ email, password });
      onAuthenticated(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const nativeIdToken = await signInWithGoogle();
      const user = await syncGoogleSession(nativeIdToken ?? undefined);
      onAuthenticated(user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  const card = (
    <div
      className="w-full max-w-[440px] rounded-[26px] p-7 border shadow-2xl"
      style={{
        backgroundColor: 'var(--gp-surface)',
        borderColor: 'var(--gp-border-strong)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              backgroundColor: 'var(--gp-accent-soft)',
              color: 'var(--gp-accent-bright)',
            }}
          >
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2
              className="font-display text-[19px] font-bold leading-tight"
              style={{ color: 'var(--gp-text-primary)' }}
            >
              GrowthPilot Private Workspace
            </h2>
            <p className="text-[12px]" style={{ color: 'var(--gp-text-muted)' }}>
              Sign in or create an account to protect your data
            </p>
          </div>
        </div>
        {isModal && onCloseModal && (
          <button
            onClick={onCloseModal}
            className="text-[12px] px-2.5 py-1 rounded-lg border cursor-pointer"
            style={{
              borderColor: 'var(--gp-border)',
              color: 'var(--gp-text-secondary)',
            }}
          >
            Close
          </button>
        )}
      </div>

      {/* Mode Switch Tabs */}
      <div
        className="grid grid-cols-2 p-1 rounded-xl border mb-5"
        style={{
          backgroundColor: 'var(--gp-surface-alt)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setError(null);
          }}
          className="py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer"
          style={{
            backgroundColor: mode === 'signin' ? 'var(--gp-accent)' : 'transparent',
            color: mode === 'signin' ? '#FFFFFF' : 'var(--gp-text-secondary)',
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setError(null);
          }}
          className="py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer"
          style={{
            backgroundColor: mode === 'signup' ? 'var(--gp-accent)' : 'transparent',
            color: mode === 'signup' ? '#FFFFFF' : 'var(--gp-text-secondary)',
          }}
        >
          Sign Up
        </button>
      </div>

      {error && (
        <div
          className="mb-4 p-3 rounded-xl text-[12.5px] border"
          style={{
            backgroundColor: 'rgba(220, 38, 38, 0.14)',
            borderColor: 'rgba(220, 38, 38, 0.4)',
            color: '#FCA5A5',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleEmailSubmit} className="flex flex-col gap-3.5">
        {mode === 'signup' && (
          <div>
            <label
              className="block text-[12px] font-medium mb-1"
              style={{ color: 'var(--gp-text-secondary)' }}
            >
              Full Name
            </label>
            <div
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl border"
              style={{
                backgroundColor: 'var(--gp-surface-alt)',
                borderColor: 'var(--gp-border)',
              }}
            >
              <User size={15} style={{ color: 'var(--gp-text-muted)' }} />
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Jacob Jones"
                className="bg-transparent text-[13.5px] outline-none w-full"
                style={{ color: 'var(--gp-text-primary)' }}
              />
            </div>
          </div>
        )}

        <div>
          <label
            className="block text-[12px] font-medium mb-1"
            style={{ color: 'var(--gp-text-secondary)' }}
          >
            Work Email
          </label>
          <div
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl border"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
            }}
          >
            <Mail size={15} style={{ color: 'var(--gp-text-muted)' }} />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="bg-transparent text-[13.5px] outline-none w-full"
              style={{ color: 'var(--gp-text-primary)' }}
            />
          </div>
        </div>

        <div>
          <label
            className="block text-[12px] font-medium mb-1"
            style={{ color: 'var(--gp-text-secondary)' }}
          >
            Password {mode === 'signup' && <span className="opacity-60">(min 6 chars)</span>}
          </label>
          <div
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl border"
            style={{
              backgroundColor: 'var(--gp-surface-alt)',
              borderColor: 'var(--gp-border)',
            }}
          >
            <Lock size={15} style={{ color: 'var(--gp-text-muted)' }} />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="bg-transparent text-[13.5px] outline-none w-full"
              style={{ color: 'var(--gp-text-primary)' }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 w-full py-2.5 px-4 rounded-xl text-[13.5px] font-semibold text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          style={{ backgroundColor: 'var(--gp-accent)' }}
        >
          <span>
            {loading
              ? 'Authenticating...'
              : mode === 'signup'
              ? 'Create Private Account'
              : 'Sign In to Workspace'}
          </span>
          <ArrowRight size={15} />
        </button>
      </form>

      <div className="flex items-center gap-3 my-4">
        <div className="flex-1 h-px" style={{ backgroundColor: 'var(--gp-border)' }} />
        <span className="text-[11px]" style={{ color: 'var(--gp-text-muted)' }}>
          OR
        </span>
        <div className="flex-1 h-px" style={{ backgroundColor: 'var(--gp-border)' }} />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        className="w-full py-2.5 px-4 rounded-xl border text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
        style={{
          backgroundColor: 'var(--gp-surface-alt)',
          borderColor: 'var(--gp-border-strong)',
          color: 'var(--gp-text-primary)',
        }}
      >
        <Chrome size={16} style={{ color: 'var(--gp-accent-bright)' }} />
        <span>Continue with Google</span>
      </button>

      {onContinuePreview && (
        <button
          type="button"
          onClick={onContinuePreview}
          className="w-full mt-3 py-1.5 text-[12px] font-medium text-center cursor-pointer hover:underline"
          style={{ color: 'var(--gp-text-muted)' }}
        >
          Explore local preview first (sign in anytime for database sync)
        </button>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        {card}
      </div>
    );
  }

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--gp-outer-bg)' }}
    >
      {card}
    </div>
  );
};
