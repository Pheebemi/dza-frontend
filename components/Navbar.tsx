'use client';

import { useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getUsername, logout } from '@/lib/api';

const links = [
  { href: '/chat', label: 'Chat' },
  { href: '/learn', label: 'Learn' },
];

const subscribe = (notify: () => void) => {
  window.addEventListener('storage', notify);
  return () => window.removeEventListener('storage', notify);
};

export default function Navbar({ onCloth = false }: { onCloth?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const username = useSyncExternalStore(subscribe, getUsername, () => null);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('pheebemi_conversation_id');
    router.push('/login');
  };

  const idle = onCloth ? 'text-white hover:bg-white/15' : 'text-ink hover:bg-cobalt-soft';
  const current = onCloth ? 'bg-white text-cobalt' : 'bg-cobalt text-white';

  return (
    <header
      className={`relative z-40 ${onCloth ? 'bg-cobalt text-white' : 'border-b border-line bg-paper text-ink'}`}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5 rounded-xl">
          <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-white">
            <Image src="/logo.png" alt="" width={64} height={64} priority className="absolute -left-3 -top-3 h-16 w-16 max-w-none" />
          </span>
          <span className="font-display text-base font-bold max-[430px]:sr-only sm:text-lg">Pheebemi</span>
        </Link>

        <div className="flex items-center gap-1">
          {links.map((l) => {
            const active = l.href === '/learn' ? pathname.startsWith('/learn') : pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-xl px-3.5 py-2 font-bold transition-colors sm:px-4 ${active ? current : idle}`}
              >
                {l.label}
              </Link>
            );
          })}

          {username ? (
            <>
              <span className="ml-2 hidden max-w-40 truncate opacity-80 md:inline">{username}</span>
              <button onClick={handleLogout} className={`rounded-xl px-3.5 py-2 font-bold transition-colors ${idle}`}>
                Log out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="ml-1 rounded-xl bg-gold px-4 py-2 font-bold text-ink transition-colors hover:bg-[#ffc845]"
            >
              Log in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
