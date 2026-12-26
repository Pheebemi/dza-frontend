'use client';

import { useState } from 'react';
import LessonHeader from '@/components/LessonHeader';
import LoadState from '@/components/LoadState';
import Footer from '@/components/Footer';
import { SoloStage } from '@/components/three';
import { getNumbers } from '@/lib/api';
import { useLoad } from '@/lib/useLoad';

interface NumberEntry {
  number?: number;
  numeral?: number;
  value?: number;
  jenjo?: string;
  dza?: string;
  word?: string;
  note?: string;
  pattern?: string;
}

const value = (e: NumberEntry, i: number) => e.number ?? e.numeral ?? e.value ?? i + 1;
const word = (e: NumberEntry) => e.jenjo || e.dza || e.word || '';

async function loadNumbers(): Promise<NumberEntry[]> {
  const res = await getNumbers();
  const list: NumberEntry[] = Array.isArray(res)
    ? res
    : (res.cardinal ?? Object.values(res).find(Array.isArray) ?? []);
  return list
    .map((e, i) => ({ ...e, number: value(e, i) }))
    .sort((a, b) => a.number - b.number);
}

export default function NumbersPage() {
  const { data = [], status, retry } = useLoad('numbers', loadNumbers);
  const [picked, setPicked] = useState(6);
  const entry = data.find((e) => e.number === picked);

  return (
    <div className="flex min-h-screen flex-col">
      <LessonHeader
        band="gold"
        title="Numbers"
        intro="Jenjo counts in fives. Six is “the sibling of one”, seven “the sibling of two”, and so on up to nine."
        stage={
          <SoloStage
            subject={
              picked <= 20
                ? { kind: 'count', count: picked }
                : { kind: 'text', text: String(picked), color: '#1b44d8', side: '#ffffff' }
            }
          />
        }
        caption={
          entry ? (
            <p className="flex items-baseline gap-3 font-display font-bold">
              <span className="text-xl font-black">{picked}</span>
              <span lang="jen">{word(entry)}</span>
            </p>
          ) : null
        }
      >
        <p className="mt-6 min-h-20 max-md:hidden" aria-live="polite">
          {entry && (
            <>
              <span className="font-display text-3xl font-extrabold">{picked}</span>
              <span className="mt-1 block font-display text-xl font-bold" lang="jen">{word(entry)}</span>
            </>
          )}
        </p>
      </LessonHeader>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-8">
        {status !== 'ready' ? (
          <LoadState status={status} onRetry={retry} />
        ) : (
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((e) => {
              const selected = e.number === picked;
              return (
                <li key={e.number}>
                  <button
                    onClick={() => setPicked(e.number!)}
                    aria-pressed={selected}
                    className={`flex h-full w-full items-center gap-4 rounded-2xl p-4 text-left transition-colors ${
                      selected ? 'bg-gold' : 'bg-mist hover:bg-gold-soft'
                    }`}
                  >
                    <span className="min-w-20 font-display text-2xl font-black tabular-nums">{e.number}</span>
                    <span className="font-display text-base font-bold" lang="jen">{word(e)}</span>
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
