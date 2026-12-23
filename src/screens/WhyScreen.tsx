import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BrainStill } from '../components/BrainStill';
import { buttonClasses } from '../components/Button';
import { EvidenceLink } from '../components/EvidenceLink';
import { Header } from '../components/Header';
import { InvalidPath } from '../components/InvalidPath';
import { ProgressDots } from '../components/ProgressDots';
import { VisualBoundary } from '../components/VisualBoundary';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';
import { shouldReduceMotion } from '../lib/settings';
import { hasWebGL } from '../lib/webgl';

const ParticleBrain = lazy(() => import('../visuals/ParticleBrain'));
const GlowTrail = lazy(() => import('../visuals/GlowTrail'));

export function WhyScreen() {
  const { id } = useParams();
  const path = getPath(id);
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);
  const still = shouldReduceMotion();

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = Number((entry.target as HTMLElement).dataset.index ?? '0');
          if (!Number.isNaN(index)) setActiveIndex(Math.min(2, Math.max(0, index)));
        });
      },
      { rootMargin: '-30% 0px -30% 0px', threshold: 0.2 },
    );
    sectionRefs.current.forEach((element) => {
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [path?.id]);

  if (!path) return <InvalidPath />;

  const why = copy.why.byPath[path.id];
  const sections = [
    { key: 'practised', heading: copy.why.practisedHeading, body: why.practised },
    { key: 'found', heading: copy.why.foundHeading, body: why.found },
    { key: 'limits', heading: copy.why.limitsHeading, body: why.limits },
  ];
  const showBrain = !still && hasWebGL();

  return (
    <div className="on-dark relative isolate flex flex-1 flex-col overflow-hidden bg-[radial-gradient(circle_at_50%_0%,#123A6B_0%,#07152F_62%)] text-cream">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {showBrain ? (
          <VisualBoundary fallback={<BrainStill />}>
            <Suspense fallback={<BrainStill />}>
              <ParticleBrain activeIndex={activeIndex} />
            </Suspense>
          </VisualBoundary>
        ) : (
          <BrainStill />
        )}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-night/50 via-night/20 to-night/75"
      />
      {!still && (
        <VisualBoundary fallback={null}>
          <Suspense fallback={null}>
            <GlowTrail />
          </Suspense>
        </VisualBoundary>
      )}

      <div className="relative z-10 flex flex-1 flex-col">
        <Header backTo={`/path/${path.id}/practice`} tone="dark" />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-column flex-1 px-4 pb-10 pt-2 focus:outline-none"
        >
          <ProgressDots current="why" tone="dark" />
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-peach">
            {path.title}
          </p>
          <h1 className="mt-1.5 font-display text-4xl leading-tight text-cream sm:text-5xl">
            {copy.why.heading}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-cream/85">{copy.why.caution}</p>

          <div className="mt-8 flex flex-col gap-24 pb-10">
            {sections.map((section, index) => (
              <section
                key={section.key}
                data-index={index}
                ref={(element) => {
                  sectionRefs.current[index] = element;
                }}
                aria-labelledby={`why-${section.key}`}
                className={`scroll-mt-24 rounded-card border p-5 backdrop-blur-sm transition-colors duration-300 ${
                  activeIndex === index
                    ? 'border-peach/50 bg-night/70'
                    : 'border-white/15 bg-night/55'
                }`}
              >
                <h2 id={`why-${section.key}`} className="font-heading text-lg font-bold text-cream">
                  {section.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-cream/90">{section.body}</p>
              </section>
            ))}
          </div>

          <div className="-mt-4">
            <EvidenceLink evidenceIds={why.evidenceIds} tone="dark" />
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <Link to={`/path/${path.id}/done`} className={buttonClasses('primary', 'w-full')}>
              {copy.why.next}
            </Link>
            <Link
              to={`/path/${path.id}/practice`}
              className={buttonClasses('secondary', 'w-full')}
            >
              {copy.why.backToPractice}
            </Link>
            <Link to={`/path/${path.id}/done`} className={buttonClasses('ghost', 'w-full text-cream hover:bg-white/10')}>
              {copy.why.skip}
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
