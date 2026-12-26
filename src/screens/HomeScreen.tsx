import { Link } from 'react-router-dom';
import { useVisits } from '../app/visit';
import { Header } from '../components/Header';
import { VisualBoundary } from '../components/VisualBoundary';
import { copy } from '../content/copy.en';
import { PATHS, getPath } from '../content/paths';
import { shouldReduceMotion } from '../lib/settings';
import { DawnHero } from '../visuals/DawnHero';
import { MoonStory, nightHour } from '../visuals/MoonStory';

function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" className={down ? 'rotate-90' : ''}
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12H21M14 5L21 12L14 19" />
    </svg>
  );
}

export function HomeScreen() {
  const visits = useVisits();
  const recent = Array.from(visits.entries()).reverse().find(([, v]) => v.last && v.last !== 'done');
  const resume = getPath(recent?.[0]);
  const last = recent?.[1].last;
  const { home } = copy;
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <section aria-labelledby="home-title" className="relative isolate overflow-hidden bg-cream">
          <VisualBoundary fallback={null}><DawnHero still={shouldReduceMotion()} /></VisualBoundary>
          <div className="relative mx-auto max-w-6xl px-5 pb-[190px] pt-8 sm:px-6 sm:py-12 lg:py-14">
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[.19em] text-accent">
              <span aria-hidden="true" className="h-px w-8 bg-accent" />{home.welcome}
            </p>
            <h1 id="home-title" className="mt-4 font-display text-[62px] font-normal leading-[.92] tracking-[-.025em] text-teal-deep sm:text-[74px] lg:text-[96px]">
              {home.headline.slice(0, -home.accent.length)}<em className="block text-teal">{home.accent}</em>
            </h1>
            <p className="mt-5 max-w-[26rem] text-[17px] font-medium leading-relaxed text-teal-deep sm:w-[45%] lg:text-lg">
              Watch a short story, read a lesson or try one exercise. Choose what fits today.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link to="#paths" replace className="inline-flex min-h-13 items-center gap-5 rounded-full bg-teal px-6 py-3.5 font-bold text-white shadow-soft hover:bg-teal-deep">
                {home.choosePath}<Arrow down />
              </Link>
              <Link to="/lessons" className="inline-flex min-h-12 items-center rounded-full border border-teal/30 bg-cream px-5 font-bold hover:bg-white">Browse lessons</Link>
            </div>
          </div>
        </section>

        <nav aria-label="Learning tools" className="border-y border-teal/10 bg-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-teal/15 px-3 py-3 text-sm font-bold sm:grid-cols-4 sm:divide-x sm:text-base">
            {[['/lessons','Short reads'],['/search','Search all'],['/surveys','Survey charts'],['/history','My history']].map(([url,label]) =>
              <Link key={url} to={url} className="flex min-h-12 items-center justify-center gap-2 rounded-xl hover:bg-cream">{label} <Arrow /></Link>)}
          </div>
        </nav>
        <section id="paths" tabIndex={-1} aria-labelledby="paths-title"
          className="mx-auto max-w-6xl scroll-mt-16 px-5 py-9 focus:outline-none sm:px-6 sm:py-12">
          {resume && last && (
            <Link to={`/path/${resume.id}/${last}`}
              className="mb-8 flex items-center justify-between gap-3 rounded-2xl bg-teal px-5 py-4 text-white hover:bg-teal-deep">
              <span><strong>{copy.steps.resume} {resume.title}</strong> · {copy.steps.short[last]}</span>
              <Arrow />
            </Link>
          )}
          <h2 id="paths-title" className="font-display text-[40px] leading-tight text-teal-deep sm:text-5xl">
            {home.pathsHeading}
          </h2>
          <ul className="mt-6 grid gap-5 md:grid-cols-3">
            {PATHS.map((path) => (
              <li key={path.id} className="path-tile flex flex-col overflow-hidden rounded-[24px] bg-white shadow-soft ring-1 ring-teal/10">
                <Link to={`/path/${path.id}`}
                  className="group flex flex-1 flex-col hover:bg-teal/5">
                  <div className="relative aspect-video overflow-hidden bg-night">
                    <VisualBoundary fallback={null}>
                      <div className="story-cover" data-visual="still">
                        <MoonStory path={path.id} beat={path.id==='ask'?1:5} t={path.id==='overthinking'?.8:.44} tone="auto" night={nightHour(new Date().getHours())}/>
                      </div>
                    </VisualBoundary>
                  </div>
                  <div className="flex flex-1 flex-col p-5 lg:p-6">
                    <h3 className="text-2xl font-bold leading-tight tracking-tight text-teal-deep">{path.title}</h3>
                    <p className="mt-2 flex-1 leading-relaxed text-[#435956]">{path.description}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-teal/10 pt-4 text-sm font-bold">
                      {home.cardAction}
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cream group-hover:bg-peach group-hover:text-peach-ink">
                        <Arrow />
                      </span>
                    </div>
                  </div>
                </Link>
                <div className="grid grid-cols-2 gap-2 px-5 pb-5 text-sm font-bold">
                  <Link aria-label={'Watch '+path.title} to={'/path/'+path.id+'/story'} className="flex min-h-12 items-center justify-center rounded-full bg-teal text-white hover:bg-teal-deep">▶ Story</Link>
                  <Link aria-label={'Practise '+path.title} to={'/path/'+path.id+'/exercise'} className="flex min-h-12 items-center justify-center rounded-full bg-cream hover:bg-peach">Exercise →</Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="guide" tabIndex={-1} aria-labelledby="guide-title" className="scroll-mt-16 bg-[#e1ebe4] focus:outline-none">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
            <h2 id="guide-title" className="font-display text-5xl text-teal-deep">{home.guide}</h2>
            <ol className="mt-7 grid gap-7 md:grid-cols-3">
              {home.guideItems.map(([title, detail], i) => (
                <li key={title} className="border-t border-teal/25 pt-5">
                  <span className="font-display text-3xl italic text-accent">0{i + 1}</span>
                  <h3 className="mt-2 text-xl font-bold">{title}</h3>
                  <p className="mt-2 leading-relaxed text-teal-deep">{detail}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-sm font-bold">{home.reassurance}</p>
          </div>
        </section>
      </main>
    </>
  );
}
