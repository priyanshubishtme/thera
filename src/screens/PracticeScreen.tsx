import { record } from '../app/activity';
import { useState } from 'react';
import { useVisits, useVisitState } from '../app/visit';
import { Link, useParams } from 'react-router-dom';
import { buttonClasses } from '../components/Button';
import { EvidenceLink } from '../components/EvidenceLink';
import { Header } from '../components/Header';
import { InvalidPath } from '../components/InvalidPath';
import { copy } from '../content/copy.en';
import { LADDERS } from '../content/ladders';
import { getPath } from '../content/paths';
import { loadLadderTicks, saveLadderTicks } from '../lib/progress';

export function PracticeScreen() {
  const logVisits=useVisits();
  const { id } = useParams();
  const path = getPath(id);
  const [planned, setPlanned] = useVisitState('plannedStep', '');
  const [ticks, setTicks] = useState<string[]>(() =>
    path ? loadLadderTicks(path.id) : [],
  );

  if (!path) return <InvalidPath />;

  const ladder = LADDERS[path.id];

  const toggle = (stepId: string, checked: boolean) => {
    const next = checked
      ? Array.from(new Set([...ticks, stepId]))
      : ticks.filter((item) => item !== stepId);
    if (checked) record(logVisits,'practice',path.id);
    setTicks(next);
    if (checked && planned === stepId) setPlanned('');
    saveLadderTicks(path.id, next);
  };

  return (
    <>
      <Header backTo={`/path/${path.id}/exercise`} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-2xl flex-1 px-4 pb-10 pt-3 focus:outline-none"
      >
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-accent">
          {path.title}
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold leading-tight">
          {copy.practice.heading}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-neutralink">{copy.practice.lead}</p>
        <p className="mt-1 text-sm leading-relaxed">{copy.practice.plan}</p>

        <ol className="mt-5 flex flex-col gap-3">
          {ladder.steps.map((step) => {
            const checkboxId = `ladder-${step.id}`;
            const checked = ticks.includes(step.id);
            return (
              <li
                key={step.id}
                className={`rounded-card border bg-white p-5 shadow-soft transition-colors ${
                  planned === step.id ? 'border-teal ring-1 ring-teal' : checked ? 'border-saved/50' : 'border-teal/10'
                }`}
              >
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
                  {step.level}
                </p>
                <h2 className="mt-1.5 font-heading text-lg font-bold leading-snug text-teal">
                  {step.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-neutralink">{step.detail}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-teal/10 pt-2">
                  <label
                    htmlFor={checkboxId}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full text-sm font-medium text-teal"
                  >
                    <input
                      id={checkboxId}
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => toggle(step.id, event.target.checked)}
                      aria-label={`${copy.practice.tick}: ${step.title}`}
                      className="h-6 w-6 cursor-pointer rounded-md border-2 border-teal/40 accent-peach focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                    />
                    {copy.practice.tick}
                  </label>
                  {!checked && (
                    <button type="button" aria-pressed={planned === step.id}
                      aria-label={`${copy.practice.choose} · ${step.title}`}
                      className="min-h-11 rounded-full bg-cream px-4 text-sm font-bold aria-pressed:bg-teal aria-pressed:text-white"
                      onClick={() => setPlanned(planned === step.id ? '' : step.id)}>
                      {planned === step.id ? copy.practice.selected : copy.practice.choose}
                    </button>
                  )}
                  {checked && (
                    <span className="text-sm font-medium text-saved">{copy.practice.ticked}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-4 text-sm leading-relaxed text-neutralink">{copy.practice.note}</p>

        <EvidenceLink evidenceIds={ladder.evidenceIds} className="mt-2" />

        <div className="mt-5 flex flex-col gap-3">
          <Link to={`/path/${path.id}/why`} className={buttonClasses('primary', 'w-full')}>
            {copy.practice.next}
          </Link>
<Link to={`/path/${path.id}/done`} className={buttonClasses('secondary', 'w-full')}>Review and finish</Link>
        </div>
      </main>
    </>
  );
}
