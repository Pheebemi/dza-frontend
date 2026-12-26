'use client';

import { useState } from 'react';
import LessonHeader from '@/components/LessonHeader';
import LoadState from '@/components/LoadState';
import WordList, { WordEntry } from '@/components/WordList';
import Footer from '@/components/Footer';
import { SoloStage } from '@/components/three';
import type { Subject } from '@/components/three/SoloScene';
import { getVocabulary } from '@/lib/api';
import { useLoad } from '@/lib/useLoad';

const model = (id: Extract<Subject, { kind: 'model' }>['id']): Subject => ({ kind: 'model', id });
const letter = (text: string): Subject => ({ kind: 'text', text });

// Keys must match the categories the API serves.
const CATEGORIES: { key: string; label: string; subject: Subject }[] = [
  { key: 'places_objects', label: 'Home and things', subject: model('house') },
  { key: 'animals', label: 'Animals', subject: model('tortoise') },
  { key: 'body_parts', label: 'Body', subject: model('eye') },
  { key: 'nature', label: 'Nature', subject: model('sun') },
  { key: 'food_materials', label: 'Food', subject: model('calabash') },
  { key: 'people_family', label: 'People and family', subject: letter('ɨ') },
  { key: 'verbs', label: 'Verbs', subject: model('boat') },
  { key: 'adjectives', label: 'Describing words', subject: letter('ɛ') },
  { key: 'colors', label: 'Colours', subject: model('beads') },
  { key: 'function_words', label: 'Little words', subject: letter('n') },
  { key: 'abstract_nouns', label: 'Ideas and events', subject: letter('ɔ') },
  { key: 'religious_spiritual', label: 'Faith', subject: letter('ə') },
];

export default function VocabularyPage() {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const { data, status, retry } = useLoad<WordEntry[]>(category.key, () => getVocabulary(category.key));

  return (
    <div className="flex min-h-screen flex-col">
      <LessonHeader
        band="leaf"
        title="Vocabulary"
        intro="Choose a topic, then search it in English or Jenjo."
        stage={<SoloStage subject={category.subject} />}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">
        <div role="group" aria-label="Topics" className="thin-scroll -mx-4 mb-7 flex gap-2 overflow-x-auto px-4 pb-3 pt-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setCategory(c)}
              aria-pressed={c.key === category.key}
              className={`shrink-0 rounded-xl px-4 py-2.5 font-bold transition-colors ${
                c.key === category.key ? 'bg-leaf text-white' : 'bg-leaf-soft hover:bg-leaf/25'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {status !== 'ready' ? (
          <LoadState status={status} onRetry={retry} />
        ) : (
          <WordList
            key={category.key}
            entries={Array.isArray(data) ? data : []}
            placeholder={`Search ${category.label.toLowerCase()}`}
            accent="bg-leaf"
          />
        )}
      </main>
      <Footer />
    </div>
  );
}
