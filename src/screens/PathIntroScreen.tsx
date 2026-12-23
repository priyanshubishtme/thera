import { Suspense, lazy, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useVisits } from '../app/visit';
import { buttonClasses } from '../components/Button';
import { Header } from '../components/Header';
import { InvalidPath } from '../components/InvalidPath';
import { RatingScale } from '../components/RatingScale';
import { VisualBoundary } from '../components/VisualBoundary';
import { copy } from '../content/copy.en';
import { EXERCISES } from '../content/exercises';
import { getPath } from '../content/paths';
import { loadRating, saveRatingBefore } from '../lib/progress';
import { shouldReduceMotion } from '../lib/settings';

const NightScene = lazy(() =>
  import('../visuals/NightScene').then((module) => ({ default: module.NightScene })),
);
const GlowTrail = lazy(() => import('../visuals/GlowTrail'));

function NightStill() {
  return (
    <div
      aria-hidden="true"
      data-visual="still"
      className="absolute inset-0 bg-[linear-gradient(180deg,#07152F_0%,#0C2549_55%,#123A6B_100%)]"
    />
  );
}

export function PathIntroScreen() {
  const { id } = useParams();
  const path = getPath(id);
  const [rating, setRating] = useState<number | null>(() => path ? loadRating(path.id).before ?? null : null);
  const still = shouldReduceMotion();
  const visits = useVisits();

  if (!path) return <InvalidPath />;

  const exercise = EXERCISES[path.id];

  const rows = [
    { key: 'story', title: copy.intro.storyTitle, meta: copy.intro.storyMeta },
    { key: 'write', title: copy.intro.writeTitle, meta: copy.intro.writeMeta },
    {
      key: 'exercise',
      title: copy.intro.exerciseTitle,
      meta: copy.intro.exerciseMeta
        .replace('{title}', exercise.title)
        .replace('{minutes}', String(exercise.minutes)),
    },
    { key: 'practice', title: copy.intro.practiceTitle, meta: copy.intro.practiceMeta },
    { key: 'why', title: copy.intro.whyTitle, meta: copy.intro.whyMeta },
  ];

  return (
    <>
      <div className="on-dark relative isolate overflow-hidden bg-night text-cream">
        <VisualBoundary fallback={<NightStill />}>
          <Suspense fallback={<NightStill />}>
            <NightScene pathId={path.id} variant="intro" still={still} />
          </Suspense>
        </VisualBoundary>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/45 to-night/85"
        />
        {!still && (
          <VisualBoundary fallback={null}>
            <Suspense fallback={null}>
              <GlowTrail />
            </Suspense>
          </VisualBoundary>
        )}
        <div className="relative z-10">
          <Header backTo="/" tone="dark" />
          <div className="mx-auto w-full max-w-column px-4 pb-11 pt-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-peach">
              {path.title}
            </p>
            <h1 className="mt-2 font-heading text-3xl font-extrabold leading-tight text-cream sm:text-4xl">
              {copy.paths.introTitle}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-cream/85">{copy.intro.lead}</p>
          </div>
        </div>
      </div>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-column flex-1 px-4 pb-10 pt-6 focus:outline-none"
      >
        <ol className="flex flex-col gap-2.5">
          {rows.map((row, index) => (
            <li key={row.key}>
              <Link
                to={`/path/${path.id}/${row.key}`}
                className="flex items-center gap-3 rounded-2xl border border-teal/10 bg-white p-4 shadow-sm hover:border-teal/40"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream font-heading text-sm font-bold text-accent"
                >
                  {index + 1}
                </span>
                <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <span className="font-medium text-teal">{row.title}</span>
                  <span className="text-sm text-neutralink">{row.meta}</span>
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>

        <div className="mt-6">
          <RatingScale
            label={copy.intro.ratingLabel}
            hint={copy.intro.ratingHint}
            value={rating}
            onChange={(value) => {
              setRating(value);
              saveRatingBefore(path.id, value);
            }}
          />
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Link to={`/path/${path.id}/story`} onClick={() => visits.delete(path.id)} className={buttonClasses('primary', 'w-full')}>
            {copy.intro.start}
          </Link>
          <Link
            to={`/path/${path.id}/exercise`}
            className={buttonClasses('secondary', 'w-full')}
          >
            {copy.intro.skipToExercise}
          </Link>
        </div>
      </main>
    </>
  );
}
