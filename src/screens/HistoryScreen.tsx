import { ActivityLog } from '../components/ActivityLog';
import { useState } from 'react';
import { useVisits } from '../app/visit';
import { lessons } from '../content/lessons';
import { STORY_TIMELINES } from '../content/storyTimeline';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { PATHS, type PathId } from '../content/paths';
import { loadLadderTicks } from '../lib/progress';
import { LADDERS } from '../content/ladders';
import { readJson, writeJson, removeKey } from '../lib/storage';

type Point = { date: string; score: number };
const key = (path: PathId) => 'mt:v1:history:' + path;

function readHistory(path: PathId): Point[] {
  return readJson<Point[]>(key(path), (data): data is Point[] => Array.isArray(data) && data.length <= 14 && data.every(item =>
    item && typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date) && Number.isFinite(Date.parse(item.date)) &&
    Number.isInteger(item.score) && item.score >= 0 && item.score <= 10)) ?? [];
}

export function SaveCheckIn({ path, score }: { path: PathId; score?: number }) {
  const [saved, setSaved] = useState<number>();
  const [error, setError] = useState(false);
  function save() {
    if (score === undefined) return;
    const points = readHistory(path);
    const now = new Date();
    const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const next = [...points.filter(item => item.date !== date), { date, score }].slice(-14);
    const ok = writeJson(key(path), next);
    setError(!ok);
    if (ok) setSaved(score);
  }
  return <div className="mt-4 border-t border-teal/15 pt-4">
    <p className="text-sm">Optional history saves one difficulty rating per day for this journey on this browser. Anyone using it can see it. Saving again replaces today’s entry.</p>
    <div className="mt-3 flex flex-wrap items-center gap-4">
      {score !== undefined && <button onClick={save} disabled={saved === score}
        className="min-h-11 rounded-full bg-teal px-5 font-bold text-white">{saved === score ? 'Saved for today' : 'Save check-in'}</button>}
      <Link to="/history" className="inline-flex min-h-11 items-center font-bold underline">View my history</Link>
    </div>
    {error && <p role="alert">This browser could not save the check-in.</p>}
  </div>;
}

function HistoryChart({ path, title }: { path: PathId; title: string }) {
  const [points, setPoints] = useState(() => readHistory(path));
  const [error, setError] = useState(false);
  const visit = useVisits().get(path);
  const steps = LADDERS[path].steps;
  const plan = steps.find(step=>step.id===visit?.plannedStep);
  const position = visit?.position ?? 0;
  const ticks = loadLadderTicks(path);
  const count = steps.filter(step => ticks.includes(step.id)).length;
  return <section className="rounded-3xl border border-teal/15 bg-white p-5 shadow-soft">
    <h2 className="font-heading text-2xl font-bold">{title}</h2>
    {position > 0 && <Link className="block py-3 underline" to={'/path/'+path+'/story'}>
      {position >= STORY_TIMELINES[path].duration ? 'Story complete · Replay' : 'Resume story at '+Math.floor(position)+' seconds'}
    </Link>}
    {plan && <p className="mt-3">Next step · {plan.title}</p>}
    {!!visit?.steps?.length && <p className="mt-2 text-sm">Exercise steps tried this visit · {visit.steps.length}</p>}
    <h3 className="mt-5 text-sm font-bold">Practice steps tried · {count} of {steps.length}</h3>
    <div aria-hidden="true" className="my-2 flex gap-1">{steps.map(step =>
      <span key={step.id} className={'h-3 flex-1 rounded '+(ticks.includes(step.id) ? 'bg-teal' : 'bg-teal/10')}/>)}</div>
    <Link className="inline-flex min-h-11 items-center underline" to={'/path/'+path+'/practice'}>Review practice steps</Link>
    <h3 className="mb-3 mt-4 text-sm font-bold">Difficulty over time · 0 to 10</h3>
    {points.length === 0 ? <p className="text-sm text-neutralink">No saved check-ins. Choose a rating on Summary, then select Save check-in.</p> :
      <ol className="space-y-3">{points.map(({date,score}) =>
        <li key={date} className="flex items-center gap-2 text-sm tabular-nums">
          <time dateTime={date}>{date}</time>
          <span aria-hidden="true" className="h-3 flex-1 rounded-full bg-cream"><span className="block h-full rounded-full bg-accent" style={{width: score*10+'%'}}/></span>
          <strong>{score} / 10</strong>
          <button className="min-h-11 min-w-11 rounded-full hover:bg-cream" aria-label={'Remove '+date+' from '+title} onClick={()=>{
            const next = readHistory(path).filter(row=>row.date !== date);
            if (writeJson(key(path),next)) { setPoints(next); setError(false); } else setError(true);
          }}>×</button>
        </li>)}</ol>}
    <Link className="mt-4 flex min-h-11 items-center font-bold underline" to={'/path/'+path+'/done'}>Check in today →</Link>
    {points.length > 0 && <details>
      <summary className="cursor-pointer py-3 text-sm">Clear this chart</summary>
      <button className="min-h-11 underline" onClick={() => {
        if (removeKey(key(path))) { setPoints([]); setError(false); } else setError(true);
      }}>Confirm removal of saved check-ins for {title}</button>
    </details>}
    {error && <p role="alert">The browser could not clear this chart.</p>}
  </section>;
}

export function HistoryScreen() {
  const recent = useVisits().get('library')?.recent ?? [];
  return <><Header backTo="history" />
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-5 py-8">
      <p className="eyebrow text-accent">Only on this browser</p>
      <h1 className="my-3 font-display text-5xl">My history</h1>
      <ActivityLog/>
      <h2 className="mb-2 font-heading text-2xl font-bold">Saved check-ins</h2>
      <p className="max-w-2xl leading-relaxed">Each chart shows up to 14 days you chose to save. Zero means “not hard” and ten means “very hard”. Days without entries are omitted. A change in difficulty can have many explanations.</p>
      <p className="mt-2 text-sm">Recent lessons, story position and selected next steps last until you reload or close this tab.</p>
      {recent.length > 0 && <section className="mt-5 rounded-2xl bg-white p-4">
        <h2 className="font-bold">Recently opened lessons</h2>
        <div className="flex flex-wrap gap-x-5">{recent.map(slug=><Link key={slug} className="py-3 underline" to={'/lessons/'+slug}>
          {lessons.find(lesson=>lesson.slug===slug)?.title}
        </Link>)}</div>
      </section>}
      <Link to="/journal" className="mr-6 inline-flex min-h-11 items-center font-bold underline">Open my journal →</Link>
      <Link to="/community" className="mr-6 inline-flex min-h-11 items-center underline">Community diary</Link>
      <Link to="/search#saved" className="mt-4 inline-flex min-h-11 items-center font-bold underline">Saved resources →</Link>
      <div className="mt-6 grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
        {PATHS.map(path => <HistoryChart key={path.id} path={path.id} title={path.title}/>)}
      </div>
    </main></>;
}
