import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import WordByWord from '@/components/WordByWord';
import LessonBands from '@/components/LessonBands';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar onCloth />
      <main>
        <Hero />
        <WordByWord />
        <section aria-labelledby="lessons">
          <h2 id="lessons" className="mx-auto max-w-7xl px-4 pb-8 font-display text-3xl font-extrabold sm:px-8 sm:text-4xl">
            Four ways in
          </h2>
          <LessonBands heading="h3" />
        </section>
      </main>
      <Footer />
    </div>
  );
}
