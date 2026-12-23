import { Link, useParams } from 'react-router-dom';
import { buttonClasses } from '../components/Button';
import { EvidenceLink } from '../components/EvidenceLink';
import { Header } from '../components/Header';
import { InvalidPath } from '../components/InvalidPath';
import { ProgressDots } from '../components/ProgressDots';
import { copy } from '../content/copy.en';
import { BREATHING, EXERCISES } from '../content/exercises';
import { getPath } from '../content/paths';

export function ExerciseScreen() {
  const { id } = useParams();
  const path = getPath(id);
  if (!path) return <InvalidPath />;

  const exercise = EXERCISES[path.id];

  return (
    <>
      <Header backTo={`/path/${path.id}/write`} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-column flex-1 px-4 pb-10 pt-3 focus:outline-none"
      >
        <ProgressDots current="exercise" />
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-accent">
          {path.title} · {copy.exercise.crumb}
        </p>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-3xl font-extrabold leading-tight">{exercise.title}</h1>
          <p className="rounded-full bg-white px-3 py-1 text-sm font-medium text-neutralink shadow-sm">
            {copy.exercise.minutes.replace('{n}', String(exercise.minutes))}
          </p>
        </div>

        <ol className="mt-5 flex flex-col gap-3">
          {exercise.steps.map((step, index) => (
            <li
              key={step}
              className="flex items-start gap-3 rounded-card border border-teal/10 bg-white p-5 shadow-soft"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream font-heading text-sm font-bold text-accent"
              >
                {index + 1}
              </span>
              <p className="pt-1 text-base leading-relaxed text-teal">{step}</p>
            </li>
          ))}
        </ol>

        {exercise.note && (
          <p className="mt-4 rounded-2xl border border-accent/25 bg-white px-4 py-3 text-sm leading-relaxed text-accent">
            {exercise.note}
          </p>
        )}

        <EvidenceLink evidenceIds={exercise.evidenceIds} className="mt-1" />

        {exercise.optional && (
          <section className="mt-4 rounded-card-lg border border-teal/15 bg-white p-5 shadow-soft">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
              {copy.exercise.optionalCard}
            </p>
            <h2 className="mt-1.5 font-heading text-xl font-bold text-teal">
              {exercise.optional.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutralink">
              {exercise.optional.detail}
            </p>
            <EvidenceLink evidenceIds={exercise.optional.evidenceIds} className="mt-1" />
          </section>
        )}

        <section className="mt-4 rounded-card-lg border border-teal/15 bg-white p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-xl font-bold text-teal">
              {copy.exercise.breathingTitle}
            </h2>
            <p className="rounded-full bg-cream px-3 py-1 text-xs font-medium text-neutralink">
              {copy.exercise.optional} · {copy.exercise.breathingMinutes}
            </p>
          </div>
          <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-teal marker:font-bold marker:text-accent">
            {BREATHING.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-3 text-sm font-medium text-accent">{BREATHING.caution}</p>
          <EvidenceLink evidenceIds={BREATHING.evidenceIds} className="mt-1" />
        </section>

        <div className="mt-6 flex flex-col gap-3">
          <Link to={`/path/${path.id}/practice`} className={buttonClasses('primary', 'w-full')}>
            {copy.exercise.next}
          </Link>
          <Link to={`/path/${path.id}/practice`} className={buttonClasses('ghost', 'w-full')}>
            {copy.exercise.skip}
          </Link>
        </div>
      </main>
    </>
  );
}
