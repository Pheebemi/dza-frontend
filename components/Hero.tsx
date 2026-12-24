'use client';

import { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { HeroStage, useMedia, useWebGL } from '@/components/three';
import type { HeroItem } from '@/components/three/HeroScene';

interface Thing extends HeroItem {
  word: string;
  english: string;
}

// Spellings are taken as they appear in the Jenjo dataset.
const THINGS: Thing[] = [
  { id: 'drum', word: 'dəŋ', english: 'drum', col: 0, row: 0, turn: 0.2, scale: 1.08 },
  { id: 'pot', word: 'ʃə́', english: 'pot', col: 1, row: 0, turn: 0, scale: 1.12 },
  { id: 'calabash', word: 'ìlə̀ŋ', english: 'calabash', col: 2, row: 0, turn: -0.5, scale: 0.98 },
  { id: 'tortoise', word: 'kwə́ŋ', english: 'tortoise', col: 0, row: 1, turn: -0.55, scale: 0.72 },
  { id: 'boat', word: 'fə', english: 'boat', col: 1, row: 1, turn: -0.45, scale: 0.78 },
  { id: 'fish', word: 'hyɨng', english: 'small fish', col: 2, row: 1, turn: -0.5, scale: 0.7 },
];

export default function Hero() {
  const wide = useMedia('(min-width: 1024px)');
  const webgl = useWebGL();
  const [selected, setSelected] = useState<string | null>('tortoise');
  const labels = useRef(new Map<string, HTMLElement>());

  const track = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      if (el) labels.current.set(id, el);
      else labels.current.delete(id);
    },
    [],
  );

  return (
    <section className="relative overflow-hidden bg-cobalt text-white lg:h-[calc(100svh-4rem)] lg:max-h-[60rem] lg:min-h-[38rem]">
      <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 sm:px-8">
        <div className="w-full pb-8 pt-8 lg:w-[33%] lg:pb-16 lg:pt-0">
          <h1 className="font-display text-[clamp(3.75rem,17vw,5.5rem)] font-black leading-none tracking-tight lg:text-[clamp(4.5rem,7.4vw,7.75rem)]">
            Səko!
          </h1>
          <p className="mt-6 max-w-[30rem] text-xl leading-relaxed">
            That’s hello in Jenjo, the language of the Dza people of Taraba State, Nigeria. Pick
            something up to learn its name.
          </p>
          <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
            <Link
              href="/chat"
              className="rounded-2xl bg-gold px-6 py-4 text-lg font-bold text-ink transition-colors hover:bg-[#ffc845]"
            >
              Talk to Pheebemi
            </Link>
            <Link
              href="/learn/alphabet"
              className="rounded-2xl bg-white/15 px-6 py-4 text-lg font-bold transition-colors hover:bg-white/25"
            >
              Start with the alphabet
            </Link>
          </div>
        </div>
      </div>

      <div className={webgl ? 'relative h-[min(118vw,46rem)] lg:absolute lg:inset-0 lg:h-auto' : 'relative lg:absolute lg:inset-y-0 lg:right-0 lg:flex lg:w-1/2 lg:items-center'}>
        <HeroStage items={THINGS} selected={selected} onSelect={setSelected} labels={labels} wide={wide} />

        {/* Names. They follow the 3D objects, and are a plain list without WebGL. */}
        <ul className={webgl ? 'pointer-events-none absolute inset-0 z-10' : 'grid w-full grid-cols-2 gap-3 px-4 pb-10 sm:px-8'}>
          {THINGS.map((t) => {
            const open = selected === t.id;
            return (
              <li
                key={t.id}
                ref={webgl ? track(t.id) : undefined}
                className={webgl ? `absolute left-0 top-0 opacity-0 transition-opacity duration-500 ${open ? 'z-20' : ''}` : ''}
              >
                <div
                  className={`pointer-events-auto flex flex-col items-center rounded-2xl bg-white text-ink shadow-[0_6px_0_rgb(14_20_70/0.28)] ${open ? 'px-1 pb-1' : ''}`}
                >
                  <button
                    onClick={() => setSelected(open ? null : t.id)}
                    aria-expanded={open}
                    className="whitespace-nowrap rounded-2xl px-2.5 py-1 font-display text-sm font-bold sm:px-4 sm:py-1.5 sm:text-base"
                  >
                    {t.word}
                    {open && <span className="ml-2 font-sans font-normal text-muted">{t.english}</span>}
                  </button>
                  {open && (
                    <Link
                      href={`/chat?ask=${encodeURIComponent(`Teach me about "${t.word}" (${t.english})`)}`}
                      className="w-full whitespace-nowrap rounded-xl bg-cobalt px-3 py-1.5 text-center text-sm font-bold text-white hover:bg-cobalt-deep"
                    >
                      Ask Pheebemi
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
