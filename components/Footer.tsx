import Link from 'next/link';
import { LESSONS } from '@/lib/lessons';

export default function Footer() {
  return (
    <footer className="mt-auto">
      <div className="hem" />
      <div className="weave bg-cobalt-deep text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-2xl font-bold">Jenjo AI</p>
            <p className="mt-2 max-w-md text-white/80">
              Built to keep the Dza language spoken. Taraba State, Nigeria.
            </p>
            <p className="mt-1 text-white/80">Created by Lemuel Emmanuel.</p>
          </div>
          <nav aria-label="Lessons" className="flex flex-wrap gap-x-6 gap-y-2">
            {LESSONS.map((l) => (
              <Link key={l.href} href={l.href} className="font-bold underline-offset-4 hover:underline">
                {l.title}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
