import Link from 'next/link';
import type { ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import { BAND_CLASS } from '@/lib/lessons';
import type { BandColor } from '@/components/three/palette';

interface Props {
  band: BandColor;
  title: string;
  intro: string;
  /** The 3D object for this lesson. */
  stage: ReactNode;
  /** What is on the stage. When given, stage and caption stay in view on phones
   *  while the list below scrolls. */
  caption?: ReactNode;
  children?: ReactNode;
}

/** A band of cloth with the lesson's title on one side and its object on the other. */
export default function LessonHeader({ band, title, intro, stage, caption, children }: Props) {
  return (
    <div className={caption !== undefined ? 'z-20 max-md:sticky max-md:-top-[18.5rem]' : ''}>
      <Navbar />
      <header className={`weave overflow-hidden ${BAND_CLASS[band]}`}>
        <div className="mx-auto grid max-w-7xl px-4 sm:px-8 md:grid-cols-2 md:items-center">
          <div className="pt-8 md:py-14">
            <Link href="/learn" className="font-bold underline-offset-4 hover:underline">
              All lessons
            </Link>
            <h1 className="mt-3 font-display text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">{title}</h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed">{intro}</p>
            {children}
          </div>
          <div className="h-64 cursor-grab touch-pan-y active:cursor-grabbing md:h-96">{stage}</div>
        </div>
      </header>
      {caption !== undefined && (
        <div className="min-h-14 border-b border-line bg-paper px-4 py-3 md:hidden" aria-live="polite">
          {caption}
        </div>
      )}
    </div>
  );
}
