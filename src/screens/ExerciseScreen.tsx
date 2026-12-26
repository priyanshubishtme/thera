import { record } from '../app/activity';
import { CalmingActivities } from '../components/CalmingActivities';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useVisits, useVisitState } from '../app/visit';
import { buttonClasses } from '../components/Button';
import { BreathingTimer } from '../components/BreathingTimer';
import { EvidenceLink } from '../components/EvidenceLink';
import { Header } from '../components/Header';
import { InvalidPath } from '../components/InvalidPath';
import { copy } from '../content/copy.en';
import { practiceFor, type Mode } from '../content/practiceModes';
import { BREATHING } from '../content/exercises';
import { loadWriting } from '../lib/progress';
import { getPath } from '../content/paths';

export function ExerciseScreen() {
  const logVisits=useVisits();
  const { id } = useParams();
  const path = getPath(id);
  const [mode, setMode] = useVisitState('mode','full');
  const [other, setOther] = useVisitState('otherSteps',{});
  const [done, setDone] = useVisitState('steps', []);
  const [focus, setFocus] = useState<number | null>(null);
  const [reflection] = useState(() => path ? loadWriting(path.id) : '');
  if (!path) return <InvalidPath />;

  const exercise = practiceFor(path.id,mode);
  function switchMode(next: Mode) {
    if (mode===next) return;
    setOther({...other,[mode]:done});
    setDone(other[next] ?? []);
    setFocus(null);
    setMode(next);
  }

  return (
    <>
      <Header backTo={`/path/${path.id}/write`} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-2xl flex-1 px-4 pb-10 pt-3 focus:outline-none"
      >
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-accent">
          {path.title} · {copy.exercise.crumb}
        </p>
        <fieldset className="my-4 rounded-3xl border border-teal/15 p-3">
          <legend className="px-2 font-bold">What fits right now?</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {(['brief','quiet','full'] as const).map(key=><button key={key}
              onClick={()=>switchMode(key)} aria-pressed={mode===key}
              className="flex min-h-11 items-center justify-between rounded-2xl bg-white px-3 py-2 text-left aria-pressed:bg-teal aria-pressed:text-white sm:block">
              <strong className="block">{{brief:'Little time',quiet:'No speaking',full:'Full practice'}[key]}</strong>
              <span className="text-sm">{{brief:'30 sec · 2 steps',quiet:'1 min · silent',full:'Original steps'}[key]}</span>
            </button>)}
          </div>
          <p className="mt-2 px-1 text-sm">Switch at any time. Each version keeps its own ticks in this tab.</p>
        </fieldset>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-3xl font-extrabold leading-tight">{exercise.title}</h1>
          <p className="rounded-full bg-white px-3 py-1 text-sm font-medium text-neutralink shadow-sm">
            {mode==='brief'?'30 seconds':copy.exercise.minutes.replace('{n}', String(exercise.minutes))}
          </p>
        </div>

        {reflection ? (
          <details className="mt-4 rounded-card bg-white px-4 py-2">
            <summary className="cursor-pointer py-2 font-medium">{copy.exercise.showReflection}</summary>
            <p className="whitespace-pre-wrap break-words pb-2">{reflection}</p>
            <Link to={`/path/${path.id}/write`} state={{ fromExercise: true }}
              className="inline-flex min-h-11 items-center underline">{copy.exercise.edit}</Link>
          </details>
        ) : (
          <Link to={`/path/${path.id}/write`} state={{ fromExercise: true }}
            className="mt-2 inline-flex min-h-11 items-center font-medium underline underline-offset-4">
            {copy.exercise.write}
          </Link>
        )}
        <p role="status" className="mt-3 text-sm font-medium text-neutralink">
          {copy.exercise.completed.replace('{n}', String(done.length)).replace('{total}', String(exercise.steps.length))}
        </p>
        <progress aria-label="Exercise steps completed" value={done.length} max={exercise.steps.length}
          className="mt-3 h-2 w-full overflow-hidden rounded-full accent-teal" />
        <p className="mt-4 text-sm text-neutralink">Try one step at a time. Check it when you have tried it; uncheck it to revisit. Stop or move on whenever you need.</p>
        <button className="min-h-11 font-bold underline" onClick={() => setFocus(focus === null ?
          Math.max(0, exercise.steps.findIndex(step => !done.includes(step))) : null)}>
          {focus === null ? 'One step at a time' : 'All instructions'}
        </button>
        {focus !== null && <div className="flex flex-wrap items-center justify-between gap-2">
          <button className="min-h-11 underline disabled:opacity-50" disabled={!focus} onClick={()=>setFocus(focus-1)}>Previous instruction</button>
          <span aria-live="polite">Step {focus+1} of {exercise.steps.length}</span>
          <button className="min-h-11 underline disabled:opacity-50" disabled={focus === exercise.steps.length-1} onClick={()=>setFocus(focus+1)}>Next instruction</button>
        </div>}
        <ol className="mt-2 flex flex-col gap-3">
          {exercise.steps.map((step, index) => (
            <li key={step} hidden={focus !== null && index !== focus}>
              <label className="flex cursor-pointer items-start gap-3 rounded-card border border-teal/10 bg-white p-4 shadow-soft">
                <input
                  type="checkbox"
                  checked={done.includes(step)}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    if (checked) record(logVisits,'exercise',path.id);
                    setDone((items) => checked ? [...items, step] : items.filter((item) => item !== step));
                  }}
                  className="mt-1 h-5 w-5 shrink-0 accent-teal"
                />
                <span><strong>{index + 1}. </strong><span>{step}</span></span>
              </label>
            </li>
          ))}
        </ol>

        {exercise.note && (
          <p className="mt-4 rounded-2xl border border-accent/25 bg-white px-4 py-3 text-sm leading-relaxed text-accent">
            {exercise.note}
          </p>
        )}

        <EvidenceLink evidenceIds={exercise.evidenceIds} className="mt-1" />
        <div className="mt-4 flex flex-wrap items-center gap-4 border-y border-teal/15 py-3">
          <Link to={`/path/${path.id}/done`} className={buttonClasses('primary')}>Finish here</Link>
          <Link replace to="#optional-practice" className="inline-flex min-h-11 items-center font-bold underline">More activities ↓</Link>
        </div>
        <div id="optional-practice" tabIndex={-1} className="scroll-mt-36" />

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

        <section id="breathe" className="mt-4 scroll-mt-36 rounded-card-lg border border-teal/15 bg-white p-5 shadow-soft">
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
          <BreathingTimer />
          <EvidenceLink evidenceIds={BREATHING.evidenceIds} className="mt-1" />
        </section>

        <CalmingActivities />
        <div className="mt-6 flex flex-col gap-3">
          <Link to={`/path/${path.id}/practice`} className={buttonClasses('primary', 'w-full')}>
            {copy.exercise.next}
          </Link>
          <p className="text-center text-sm text-neutralink">You do not have to complete every activity to continue.</p>
        </div>
      </main>
    </>
  );
}
