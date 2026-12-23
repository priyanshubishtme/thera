import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '../components/Button';
import { Header } from '../components/Header';
import { VisualBoundary } from '../components/VisualBoundary';
import { copy } from '../content/copy.en';
import { PATHS } from '../content/paths';
import { shouldReduceMotion } from '../lib/settings';

const DawnHero = lazy(() =>
  import('../visuals/DawnHero').then((module) => ({ default: module.DawnHero })),
);

function HeroStill() {
  return (
    <div aria-hidden="true" data-visual="still" className="pointer-events-none absolute inset-0">
      <div className="absolute left-1/2 top-[54%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/45 blur-3xl" />
    </div>
  );
}

const CARD_MARKS: Record<string, string> = {
  stage: 'M18 40 C18 24 30 14 40 14 C50 14 62 24 62 40 C62 46 58 50 52 50 L28 50 C22 50 18 46 18 40 Z',
  ask: 'M20 20 H60 V44 H40 L28 54 V44 H20 Z',
  overthinking: 'M40 14 C22 14 14 28 20 40 C24 48 34 50 40 50 C46 50 56 48 60 40 C66 28 58 14 40 14 Z',
};

function CardMark({ id }: { id: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#FBE3D0,#E8A87C)]"
    >
      <svg viewBox="0 0 80 64" className="h-8 w-8" fill="none" stroke="#1B5E5E" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d={CARD_MARKS[id] ?? CARD_MARKS.stage} />
        {id === 'overthinking' && <path d="M30 34 C36 28 44 28 50 34" />}
        {id === 'ask' && <path d="M30 32 H50" />}
        {id === 'stage' && <path d="M30 38 C34 42 46 42 50 38" />}
      </svg>
    </span>
  );
}

export function HomeScreen() {
  const still = shouldReduceMotion();

  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <section
          aria-labelledby="home-title"
          className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#F6E3D8_0%,#E6DEF0_38%,#C9D7EE_72%,#A8BEDF_100%)] pb-[250px] sm:pb-[310px]"
        >
          <VisualBoundary fallback={<HeroStill />}>
            <Suspense fallback={<HeroStill />}>
              <DawnHero still={still} />
            </Suspense>
          </VisualBoundary>

          <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-4 pt-10 text-center sm:pt-14">
            <h1
              id="home-title"
              className="max-w-3xl font-display text-5xl leading-[1.04] text-teal-deep sm:text-6xl md:text-7xl"
            >
              {copy.home.headline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-teal-deep/90 sm:text-lg">
              {copy.home.sub}
            </p>
            <Link to="#paths" replace className={buttonClasses('primary', 'mt-7')}>
              {copy.home.choosePath}
            </Link>
          </div>
        </section>

        <section
          id="paths"
          tabIndex={-1}
          aria-labelledby="paths-title"
          className="mx-auto w-full max-w-5xl scroll-mt-4 px-4 pb-12 pt-10"
        >
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-accent">
            {copy.home.choosePath}
          </p>
          <h2 id="paths-title" className="mt-2 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">
            {copy.home.pathsHeading}
          </h2>

          <ul className="mt-7 grid gap-4 sm:grid-cols-3">
            {PATHS.map((path) => (
              <li key={path.id}>
                <Link
                  to={`/path/${path.id}`}
                  className="group flex h-full flex-col rounded-card-lg border border-teal/10 bg-white p-6 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
                >
                  <CardMark id={path.id} />
                  <h3 className="mt-4 text-xl font-bold text-teal">{path.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-neutralink">
                    {path.description}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-accent">
                    {copy.home.cardAction}
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14" />
                      <path d="m13 6 6 6-6 6" />
                    </svg>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-8 max-w-2xl text-sm leading-relaxed text-neutralink">
            {copy.home.reassurance}
          </p>
        </section>
      </main>
    </>
  );
}
