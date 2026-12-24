'use client';

import LessonHeader from '@/components/LessonHeader';
import LoadState from '@/components/LoadState';
import WordList, { WordEntry } from '@/components/WordList';
import Footer from '@/components/Footer';
import { SoloStage } from '@/components/three';
import { getPhrases } from '@/lib/api';
import { useLoad } from '@/lib/useLoad';

export default function PhrasesPage() {
  const { data, status, retry } = useLoad<WordEntry[]>('phrases', getPhrases);

  return (
    <div className="flex min-h-screen flex-col">
      <LessonHeader
        band="cobalt"
        title="Phrases"
        intro="Whole sentences, ready to say. Search for a word you know and see how it’s used."
        stage={<SoloStage subject={{ kind: 'model', id: 'drum' }} />}
      />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-8">
        {status !== 'ready' ? (
          <LoadState status={status} onRetry={retry} />
        ) : (
          <WordList entries={Array.isArray(data) ? data : []} placeholder="Search phrases" accent="bg-cobalt" wide />
        )}
      </main>
      <Footer />
    </div>
  );
}
