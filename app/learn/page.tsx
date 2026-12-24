import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import LessonBands from '@/components/LessonBands';
import Footer from '@/components/Footer';

export const metadata: Metadata = { title: 'Learn Jenjo' };

export default function LearnPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main>
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-8 sm:pt-14">
          <h1 className="font-display text-4xl font-black sm:text-5xl">Learn Jenjo</h1>
          <p className="mt-3 text-lg text-muted">Pick a band to start. The alphabet is a good first one.</p>
        </div>
        <LessonBands />
      </main>
      <Footer />
    </div>
  );
}
