'use client';

import { useState } from 'react';
import LessonHeader from '@/components/LessonHeader';
import LoadState from '@/components/LoadState';
import Footer from '@/components/Footer';
import { SoloStage } from '@/components/three';
import { getAlphabet } from '@/lib/api';
import { useLoad } from '@/lib/useLoad';

interface AlphabetEntry {
  letter?: string;
  character?: string;
  example?: string;
  example_word?: string;
  meaning?: string;
  english?: string;
}

/** "Dz dz" → "dz", "Əə" → "ə": the small form is what learners meet most. */
function smallForm(letter: string) {
  const parts = letter.trim().split(/\s+/);
  if (parts.length > 1) return parts[parts.length - 1];
  const chars = [...letter.trim()];
  return chars.length === 2 && chars[0] !== chars[0].toLowerCase() ? chars[1] : letter.toLowerCase();
}

const example = (e: AlphabetEntry) => e.example || e.example_word || '';
const meaning = (e: AlphabetEntry) => e.meaning || e.english || '';

export default function AlphabetPage() {
  const { data, status, retry } = useLoad<AlphabetEntry[]>('alphabet', getAlphabet);
  const [index, setIndex] = useState<number | null>(null);

  const letters = Array.isArray(data) ? data : [];
  // Open on ə, the letter in "Səko" that English readers trip over first.
  const start = Math.max(0, letters.findIndex((e) => (e.letter || e.character || '').includes('ə')));
  const at = index ?? start;
  const entry = letters[at];
  const name = entry ? entry.letter || entry.character || '' : 'Əə';

  return (
    <div className="flex min-h-screen flex-col">
      <LessonHeader
        band="red"
        title="Alphabet"
        intro="Choose a letter to pick it up. Drag it around to see its shape from every side."
        stage={<SoloStage subject={{ kind: 'text', text: smallForm(name) }} />}
        caption={entry ? <Caption name={name} word={example(entry)} meaning={meaning(entry)} compact /> : null}
      >
        <div className="mt-6 min-h-24 max-md:hidden" aria-live="polite">
          {entry && <Caption name={name} word={example(entry)} meaning={meaning(entry)} />}
        </div>
      </LessonHeader>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-8">
        {status !== 'ready' ? (
          <LoadState status={status} onRetry={retry} />
        ) : (
          <ul className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 lg:grid-cols-10">
            {letters.map((e, i) => {
              const selected = i === at;
              return (
                <li key={i}>
                  <button
                    onClick={() => setIndex(i)}
                    aria-pressed={selected}
                    className={`flex aspect-square w-full flex-col items-center justify-center rounded-2xl px-1 transition-[background-color,transform] duration-200 ${
                      selected
                        ? 'bg-red text-white'
                        : e.letter && /[əɛɨɔƏƐƗƆ]/.test(e.letter)
                          ? 'bg-red-soft hover:-translate-y-0.5'
                          : 'bg-mist hover:-translate-y-0.5 hover:bg-cobalt-soft'
                    }`}
                  >
                    <span className="whitespace-nowrap font-display text-lg font-extrabold sm:text-2xl">{e.letter || e.character}</span>
                    <span className={`mt-1 max-w-full truncate text-sm ${selected ? '' : 'text-muted'}`}>{example(e)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}

function Caption({ name, word, meaning, compact }: { name: string; word: string; meaning: string; compact?: boolean }) {
  return (
    <p className={compact ? 'flex items-baseline gap-3' : ''}>
      <span className={`font-display font-extrabold ${compact ? 'text-xl text-red' : 'text-2xl'}`}>{name}</span>
      {word && (
        <span className={compact ? 'text-lg' : 'mt-1 block text-xl'}>
          as in <strong lang="jen">{word}</strong>
          {meaning && <>, {meaning}</>}
        </span>
      )}
    </p>
  );
}
