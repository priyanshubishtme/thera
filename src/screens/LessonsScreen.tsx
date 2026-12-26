import { record } from '../app/activity';
import { usePageState, useVisits } from '../app/visit';
import { Link, useLocation } from 'react-router-dom';
import { Header } from '../components/Header';
import { LessonPlayer } from '../components/LessonPlayer';
import { matchesWords } from '../lib/search';

import { lessons } from '../content/lessons';
function Lesson({ lesson }: { lesson: typeof lessons[number] }) {
  const visits = useVisits();
  const [choice, choose] = usePageState<number | undefined>(lesson.slug+'answer', undefined);
  const [reading,setReading] = usePageState(lesson.slug+'open',useLocation().hash==='#'+lesson.slug);
  const remember = (kind:'lesson'|'audio'='lesson') => {
    record(visits,kind,lesson.slug);
    const previous = visits.get('library')?.recent ?? [];
    visits.set('library', {recent:[lesson.slug,...previous.filter(id=>id!==lesson.slug)].slice(0,5)});
  };
  return <article id={lesson.slug} tabIndex={-1} className="scroll-mt-20 overflow-hidden rounded-3xl border border-teal/15 bg-white shadow-soft">
    <LessonPlayer lesson={lesson} remember={()=>remember('audio')}/>
    <div className="p-5">
      <p className="eyebrow text-accent">One minute read</p>
      <h2 className="mt-2 font-heading text-2xl font-bold">{lesson.title}</h2>
      <p className="mt-2 font-bold">{lesson.aim}</p>
      <p className="my-3 leading-relaxed text-neutralink">{lesson.sceneText}</p>
      <details open={reading} onToggle={e=>{
        setReading(e.currentTarget.open);
        if (e.currentTarget.open) remember();
      }} className="border-t border-teal/15">
        <summary onClick={()=>{ if (!reading) remember(); }} className="cursor-pointer py-4 font-bold">Read and try</summary>
        <p className="leading-relaxed text-neutralink">{lesson.read}</p>
        <fieldset className="my-5 space-y-2">
          <legend className="font-bold">{lesson.prompt}</legend>
          {lesson.options.map((option, i) => <button key={option} aria-pressed={choice === i}
            className="block min-h-12 w-full rounded-xl bg-cream px-4 py-3 text-left aria-pressed:bg-teal aria-pressed:text-white"
            onClick={() => choose(i)}>{option}</button>)}
        </fieldset>
        {choice !== undefined && <div className="rounded-xl bg-cream p-4">
          <p role="status">{lesson.answers[choice]}</p>
          <button className="min-h-11 font-bold underline" onClick={() => choose(undefined)}>Try again</button>
        </div>}
        <h3 className="mt-4 font-bold">Your turn</h3>
        <p className="my-2 leading-relaxed">{lesson.tryIt}</p>
        <p className="my-3 rounded-xl bg-cream p-4 font-bold">{lesson.takeaway}</p>
        <Link className="inline-flex min-h-11 items-center underline" to={'/sources#'+lesson.source}>Related research and limits</Link>
        <p className="text-sm text-neutralink">This fictional example has not been studied.</p>
      </details>
      <Link className="mt-2 flex min-h-12 items-center justify-center rounded-full bg-teal font-bold text-white" to={'/path/'+lesson.path+'/exercise'}>Try a guided exercise →</Link>
    </div>
  </article>;
}

export function LessonsScreen() {
  const [query, setQuery] = usePageState('query','');
  const results = lessons.filter(item => matchesWords(query, item.title, item.tags, item.read, item.sceneText, item.tryIt));
  return <><Header backTo="history" />
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-5 py-8">
      <p className="eyebrow text-accent">Read · Reflect · Practise</p>
      <h1 className="my-3 font-display text-5xl">Short lessons</h1>
      <p>Pick a situation, explore a choice and try a small action. You can stop at any time.</p>
      <div className="my-6 flex flex-wrap items-center gap-4">
        <input type="search" aria-label="Search lessons" placeholder="Search exams, friends, self-doubt…" value={query}
          onChange={event => setQuery(event.target.value)} className="min-h-12 w-full max-w-md rounded-2xl border border-teal/30 bg-white px-4"/>
        <Link to="/history" className="font-bold underline">History</Link>
        <Link to="/sources" className="font-bold underline">Search studies</Link>
        <Link to="/surveys" className="font-bold underline">Survey charts</Link>
      </div>
      <p role="status" className="mb-3 text-sm">{results.length ? results.length+' of '+lessons.length+' lessons' : 'No matching lessons.'}</p>
      {query && <button className="mb-4 min-h-11 underline" onClick={() => setQuery('')}>Clear search</button>}
      <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">{results.map(item => <Lesson key={item.title} lesson={item}/>)}</div>
    </main></>;
}
