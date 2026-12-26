'use client';

import { useState } from 'react';
import { clean } from '@/lib/lessons';

export interface WordEntry {
  jenjo?: string;
  dza?: string;
  word?: string;
  phrase?: string;
  english?: string;
  meaning?: string;
  translation?: string;
}

const jenjo = (e: WordEntry) => clean(e.jenjo || e.dza || e.word || e.phrase);
const english = (e: WordEntry) => clean(e.english || e.meaning || e.translation);

interface Props {
  entries: WordEntry[];
  placeholder: string;
  /** Colour of the rule that starts each entry. */
  accent: string;
  wide?: boolean;
}

const PAGE = 60;

/** Searchable Jenjo–English list. */
export default function WordList({ entries, placeholder, accent, wide }: Props) {
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const q = query.trim().toLowerCase();
  const found = q
    ? entries.filter((e) => jenjo(e).toLowerCase().includes(q) || english(e).toLowerCase().includes(q))
    : entries;

  return (
    <>
      <label className="block max-w-xl">
        <span className="sr-only">{placeholder}</span>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(PAGE);
          }}
          placeholder={placeholder}
          className="w-full rounded-2xl border-2 border-line bg-paper px-5 py-3.5 text-lg placeholder:text-muted focus:border-cobalt focus:outline-none"
        />
      </label>

      {found.length === 0 ? (
        <p className="py-14 text-lg text-muted">
          {q ? `Nothing matches “${query.trim()}”. Try a shorter word, in English or Jenjo.` : 'No words here yet.'}
        </p>
      ) : (
        <>
          <ul className={`mt-6 grid gap-x-10 ${wide ? 'lg:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
            {found.slice(0, limit).map((e, i) => (
              <li key={i} className="flex gap-4 border-b border-line py-4">
                <span className={`w-1.5 shrink-0 rounded-full ${accent}`} />
                <div className="min-w-0">
                  <p className="break-words font-display text-lg font-bold leading-snug" lang="jen">{jenjo(e)}</p>
                  <p className="mt-1 text-base text-muted">{english(e)}</p>
                </div>
              </li>
            ))}
          </ul>
          {found.length > limit && (
            <button
              onClick={() => setLimit((n) => n + PAGE)}
              className="mt-8 rounded-2xl bg-ink px-6 py-3.5 font-bold text-white hover:bg-cobalt-deep"
            >
              Show more ({found.length - limit} left)
            </button>
          )}
        </>
      )}
    </>
  );
}
