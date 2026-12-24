import type { ModelId } from '@/components/three/models';
import type { BandColor } from '@/components/three/palette';

export interface Lesson {
  href: string;
  title: string;
  desc: string;
  band: BandColor;
  model: ModelId;
}

// Each lesson owns one band of the cloth and keeps that colour on every page.
export const LESSONS: Lesson[] = [
  {
    href: '/learn/alphabet',
    title: 'Alphabet',
    desc: 'Every letter, including the ones English doesn’t have',
    band: 'red',
    model: 'letter',
  },
  {
    href: '/learn/vocabulary',
    title: 'Vocabulary',
    desc: 'Words for home, animals, the body, food and more',
    band: 'leaf',
    model: 'house',
  },
  {
    href: '/learn/phrases',
    title: 'Phrases',
    desc: 'Whole sentences you can say today',
    band: 'cobalt',
    model: 'drum',
  },
  {
    href: '/learn/numbers',
    title: 'Numbers',
    desc: 'Count in fives, the Jenjo way',
    band: 'gold',
    model: 'beads',
  },
];

/** Tailwind classes per band. Gold is the only one that takes dark text. */
export const BAND_CLASS: Record<BandColor, string> = {
  red: 'bg-red text-white',
  leaf: 'bg-leaf text-white',
  cobalt: 'bg-cobalt text-white',
  gold: 'bg-gold text-ink',
};

/** The dataset carries editor's notes like "(IPA confirmed)"; learners don't need them. */
export const clean = (text = '') =>
  text
    .replace(/\s*\((?:[^()]*,\s*)?(?:IPA )?confirmed\)/gi, '')
    .replace(/\s*\(variant spelling\)/gi, '')
    .trim();
