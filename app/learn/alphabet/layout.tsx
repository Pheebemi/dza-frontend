import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Jenjo alphabet' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
