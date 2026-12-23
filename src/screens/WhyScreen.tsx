import { Link, useParams } from 'react-router-dom';
import { buttonClasses } from '../components/Button';
import { EvidenceLink } from '../components/EvidenceLink';
import { Header } from '../components/Header';
import { InvalidPath } from '../components/InvalidPath';
import { ProgressDots } from '../components/ProgressDots';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';

export function WhyScreen() {
  const { id } = useParams();
  const path = getPath(id);
  if (!path) return <InvalidPath />;

  const why = copy.why.byPath[path.id];
  const sections = [
    { key: 'practised', heading: copy.why.practisedHeading, body: why.practised },
    { key: 'found', heading: copy.why.foundHeading, body: why.found },
    { key: 'limits', heading: copy.why.limitsHeading, body: why.limits },
  ];

  return (
    <div className="on-dark flex flex-1 flex-col bg-[radial-gradient(circle_at_50%_0%,#123A6B_0%,#07152F_62%)] text-cream">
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
        <p className="mt-3 text-sm leading-relaxed text-cream/80">{copy.why.caution}</p>

        <div className="mt-6 flex flex-col gap-3">
          {sections.map((section) => (
            <section
              key={section.key}
              className="rounded-card border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm"
            >
              <h2 className="font-heading text-lg font-bold text-cream">{section.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-cream/85">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-1">
          <EvidenceLink evidenceIds={why.evidenceIds} tone="dark" />
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <Link to={`/path/${path.id}/done`} className={buttonClasses('primary', 'w-full')}>
            {copy.why.next}
          </Link>
          <Link to={`/path/${path.id}/done`} className={buttonClasses('secondary', 'w-full')}>
            {copy.why.skip}
          </Link>
        </div>
      </main>
    </div>
  );
}
