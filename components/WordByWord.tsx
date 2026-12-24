import Link from 'next/link';

// "Give me water to drink", glossed only where the Jenjo dataset has a meaning.
const SENTENCE: { word: string; gloss?: string }[] = [
  { word: 'A' },
  { word: 'tə', gloss: 'give' },
  { word: 'mi', gloss: 'me' },
  { word: 'mɨng', gloss: 'water' },
  { word: 'lə' },
  { word: 'n', gloss: 'I' },
  { word: 'nwa', gloss: 'drink' },
];

const COLOURS = ['bg-gold', 'bg-red text-white', 'bg-cobalt text-white', 'bg-gold', 'bg-leaf text-white'];

export default function WordByWord() {
  let n = 0;
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:items-end">
        <div>
          <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Ask in English. Get it word by word.
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">
            Pheebemi doesn’t just translate. It takes the sentence apart, so next time you can build
            your own.
          </p>
          <Link
            href="/chat"
            className="mt-6 inline-block text-lg font-bold text-cobalt underline underline-offset-4 hover:text-cobalt-deep"
          >
            Ask your own question
          </Link>
        </div>

        <div>
          <p className="w-fit max-w-full rounded-3xl rounded-bl-md bg-mist px-5 py-3 text-lg">
            How do I say “Give me water to drink”?
          </p>
          <p className="mt-6 flex flex-wrap items-start gap-x-2 gap-y-3 sm:gap-x-3" lang="jen">
            {SENTENCE.map((s, i) => (
              <span
                key={i}
                className={`rounded-2xl pb-2.5 pt-1.5 font-display text-4xl font-extrabold sm:text-6xl ${
                  s.gloss ? `px-3.5 sm:px-4 ${COLOURS[n++]}` : 'px-1'
                }`}
              >
                {s.word}
                {s.gloss && (
                  <span lang="en" className="mt-1 block font-sans text-base font-normal sm:text-lg">
                    {s.gloss}
                  </span>
                )}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
