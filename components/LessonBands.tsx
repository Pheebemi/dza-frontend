'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LessonStage, useMedia } from '@/components/three';
import { BAND_CLASS, LESSONS } from '@/lib/lessons';

const MODELS = LESSONS.map((l) => l.model);

/** The four lessons as four bands of one cloth, each with its own object. */
export default function LessonBands({ heading: Heading = 'h2' }: { heading?: 'h2' | 'h3' }) {
  const columns = useMedia('(min-width: 1024px)');
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className="relative">
      <ul className="grid auto-rows-fr lg:grid-cols-4">
        {LESSONS.map((l, i) => (
          <li key={l.href} className={i > 0 ? 'border-white max-lg:border-t-[5px] lg:border-l-[5px]' : ''}>
            <Link
              href={l.href}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className={`weave group flex h-44 flex-col justify-center px-5 -outline-offset-8 sm:px-8 lg:h-[34rem] lg:justify-start lg:px-7 lg:pt-9 ${BAND_CLASS[l.band]}`}
            >
              <Heading className="font-display text-2xl font-extrabold lg:text-[1.75rem]">{l.title}</Heading>
              <p className="mt-2 max-w-[13rem] text-base leading-snug sm:max-w-xs lg:text-lg">{l.desc}</p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="pointer-events-none absolute inset-0">
        <LessonStage models={MODELS} active={active} columns={columns} />
      </div>
    </div>
  );
}
