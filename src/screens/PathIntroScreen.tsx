import { useState } from 'react';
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
import { MoonStory, nightHour } from '../visuals/MoonStory';
import { JourneyCheckIn } from '../components/JourneyCheckIn';
import { ActivityIcon } from '../components/JourneyNav';

export function PathIntroScreen() {
  const { id } = useParams();
  const path = getPath(id);
  const [rating, setRating] = useState<number | null>(() => path ? loadRating(path.id).before ?? null : null);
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
  ] as const;
  const last = visits.get(path.id)?.last;
  const resume = last && last !== 'done' ? last : undefined;
  const base = `/path/${path.id}`;

  return (
    <>
      <Header backTo="/" />
      <main id="main" tabIndex={-1}
        className="mx-auto grid w-full max-w-6xl flex-1 content-start items-start gap-7 px-5 pb-12 pt-4 focus:outline-none sm:px-6 md:grid-cols-2 md:gap-x-10 md:pt-10 lg:gap-x-16">
        <section className="md:row-span-2">
          <Link to="/#paths" className="mb-3 inline-flex min-h-11 items-center gap-2 font-bold hover:underline">
            <span aria-hidden="true">←</span> {copy.steps.all}
          </Link>
          <div className="aspect-video overflow-hidden rounded-card bg-night">
            <VisualBoundary fallback={null}><div className="story-cover" data-visual="still">
                        <MoonStory path={path.id} beat={path.id==='ask'?1:5} t={path.id==='overthinking'?.8:.44} tone="auto" night={nightHour(new Date().getHours())}/>
                      </div></VisualBoundary>
          </div>
          <h1 className="mt-5 font-display text-5xl leading-none tracking-tight text-teal-deep lg:text-7xl">{path.title}</h1>
          <p className="mt-3 max-w-md text-lg leading-relaxed text-[#435956]">{copy.intro.goals[path.id]}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">
            {resume && (
              <Link to={`${base}/${resume}`} className={buttonClasses('primary')}>
                {copy.steps.resume} {copy.steps.short[resume]} <span aria-hidden="true">→</span>
              </Link>
            )}
            <Link to={`${base}/story`} onClick={(event) => {
              if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) visits.delete(path.id);
            }} className={resume ? 'inline-flex min-h-12 items-center font-bold underline' : buttonClasses('primary')}>
              {copy.intro.start} <span aria-hidden="true" className="ml-2">→</span>
            </Link>
            <Link to={`${base}/exercise`} className="inline-flex min-h-12 items-center font-bold underline underline-offset-4">
              {copy.intro.skipToExercise}
            </Link>
          </div>
        </section>

        <section className="md:pt-2">
          <h2 className="text-2xl font-bold text-teal-deep sm:text-3xl">{copy.paths.introTitle}</h2>
          <p className="mt-2 text-[#435956]">{copy.intro.lead}</p>
          <ol className="mt-4 divide-y divide-teal/10 overflow-hidden rounded-3xl bg-white shadow-soft">
            {rows.map(({ key, title, meta }, i) => (
              <li key={key}>
                <Link to={`${base}/${key}`} className="flex items-center gap-3 p-4 hover:bg-teal/5 focus-visible:-outline-offset-4">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${key === resume ? 'bg-teal text-white' : 'bg-[#e4eeea]'}`}>
                    <ActivityIcon step={key} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-bold">{i + 1}. {title}</span>
                    <span className="block text-sm text-[#536661]">{meta}</span>
                  </span>
                  {key === resume && <span className="text-xs font-bold text-accent">{copy.intro.last}</span>}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <div className="space-y-4">
        <RatingScale label={copy.intro.ratingLabel} hint={copy.intro.ratingHint} value={rating}
          onChange={(value) => {
            setRating(value);
            saveRatingBefore(path.id, value);
          }} />
        <JourneyCheckIn pathId={path.id} />
        </div>
      </main>
    </>
  );
}
