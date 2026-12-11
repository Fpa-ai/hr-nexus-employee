'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { setTokens } from '@/lib/auth';
import { useLocale } from '@/lib/use-locale';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function EmployeeLoginPage() {
  const router = useRouter();
  const { messages, LanguageControl } = useLocale();
  const [email, setEmail] = useState('employee@hrnexusai.local');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        throw new Error(messages.invalidCredentials);
      }
      const data = (await res.json()) as {
        accessToken: string;
        refreshToken?: string;
      };
      setTokens(data.accessToken, data.refreshToken);
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : messages.loginFailed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="employee-shell relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(47,107,255,0.22),transparent_42%),radial-gradient(circle_at_80%_10%,rgba(168,85,247,0.16),transparent_40%),radial-gradient(circle_at_70%_80%,rgba(34,211,238,0.14),transparent_45%)]"
      />
      <div className="relative w-full max-w-md">
        <div className="mb-4 flex justify-end">{LanguageControl}</div>
        <form onSubmit={onSubmit} className="glass-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#2f6bff,#22d3ee)] shadow-[0_10px_24px_-12px_rgba(47,107,255,0.9)]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M4 19V9M10 19V5M16 19v-7M22 19V11" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </span>
            <div>
              <p className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-[1.85rem]">
                {messages.loginTitle}
              </p>
              <p className="text-sm text-ink-muted">{messages.loginSubtitle}</p>
            </div>
          </div>

          <label className="mt-6 block text-sm font-medium text-ink-muted">
            {messages.email}
            <input
              className="mt-1 min-h-11 w-full rounded-2xl border border-line bg-white/80 px-3 py-2.5 text-base text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15 sm:text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="email"
              inputMode="email"
              required
            />
          </label>

          <label className="mt-4 block text-sm font-medium text-ink-muted">
            {messages.password}
            <input
              className="mt-1 min-h-11 w-full rounded-2xl border border-line bg-white/80 px-3 py-2.5 text-base text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15 sm:text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete="current-password"
              required
            />
          </label>

          {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}

          <button type="submit" disabled={loading} className="btn btn-primary mt-6 w-full disabled:opacity-60">
            {loading ? messages.signingIn : messages.signIn}
          </button>
        </form>
      </div>
    </div>
  );
}
