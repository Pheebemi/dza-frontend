'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { HeroStage, useMedia } from '@/components/three';
import type { HeroItem } from '@/components/three/HeroScene';
import { login, signup } from '@/lib/api';

const SCENE: HeroItem[] = [
  { id: 'house', col: 0, row: 0, turn: 0.35, scale: 0.98 },
  { id: 'letter', col: 1, row: 0, turn: -0.25, scale: 0.95 },
  { id: 'drum', col: 2, row: 0, turn: 0.2, scale: 1 },
  { id: 'fish', col: 0, row: 1, turn: -0.35, scale: 0.78 },
  { id: 'beads', col: 1, row: 1, turn: -0.3, scale: 0.7 },
  { id: 'tortoise', col: 2, row: 1, turn: -2.6, scale: 0.72 },
];

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const labels = useRef(new Map<string, HTMLElement>());
  const wide = useMedia('(min-width: 1024px)');

  const isLogin = mode === 'login';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) await login(username.trim(), password);
      else await signup(username.trim(), password);
      router.push('/chat');
    } catch (err) {
      // fetch() throws a TypeError when the server can't be reached at all.
      setError(
        err instanceof TypeError
          ? 'Can’t reach the server. Check your connection and try again.'
          : err instanceof Error
            ? err.message
            : 'Something went wrong. Try again.',
      );
      setLoading(false);
    }
  };

  const field =
    'mt-1.5 w-full rounded-2xl border-2 border-line bg-paper px-4 py-3 text-lg placeholder:text-muted focus:border-cobalt focus:outline-none';

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <div className="hem lg:hidden" />
      <div className="grid flex-1 lg:grid-cols-[minmax(26rem,1fr)_1.35fr]">
        <main className="flex items-center justify-center px-4 py-12 sm:px-8">
          <div className="w-full max-w-sm">
            <h1 className="font-display text-4xl font-black leading-tight">
              {isLogin ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="mt-3 text-lg text-muted">
              {isLogin ? 'Log in to pick up where you left off.' : 'Sign up to talk to Pheebemi and keep your chats.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <label className="block font-bold">
                Username
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  autoCapitalize="none"
                  required
                  className={`${field} font-normal`}
                />
              </label>
              <label className="block font-bold">
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  minLength={isLogin ? undefined : 6}
                  required
                  aria-describedby={isLogin ? undefined : 'password-hint'}
                  className={`${field} font-normal`}
                />
                {!isLogin && (
                  <span id="password-hint" className="mt-1.5 block font-normal text-muted">
                    At least 6 characters
                  </span>
                )}
              </label>

              {error && (
                <p role="alert" className="rounded-2xl bg-red-soft px-4 py-3">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-cobalt py-4 text-lg font-bold text-white transition-colors hover:bg-cobalt-deep disabled:opacity-60"
              >
                {loading ? 'One moment…' : isLogin ? 'Log in' : 'Sign up'}
              </button>
            </form>

            <p className="mt-6 text-lg text-muted">
              {isLogin ? 'New here? ' : 'Already have an account? '}
              <Link
                href={isLogin ? '/signup' : '/login'}
                className="font-bold text-cobalt underline underline-offset-4 hover:text-cobalt-deep"
              >
                {isLogin ? 'Create an account' : 'Log in'}
              </Link>
            </p>
          </div>
        </main>

        <div className="relative hidden bg-cobalt lg:block">
          <div className="absolute inset-0">
            {wide && <HeroStage items={SCENE} selected={selected} onSelect={setSelected} labels={labels} wide={false} />}
          </div>
        </div>
      </div>
    </div>
  );
}
