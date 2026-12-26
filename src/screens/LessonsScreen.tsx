import { useEffect } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { record } from '../app/activity';
import { usePageState, useVisits } from '../app/visit';
import { Header } from '../components/Header';
import { LessonPlayer } from '../components/LessonPlayer';
import { lessons } from '../content/lessons';
import { matchesWords } from '../lib/search';
import { LessonPoster } from '../visuals/LessonPoster';
import { NotFoundScreen } from './NotFoundScreen';

export function LessonScreen() {
  const {slug}=useParams();
  const lesson=lessons.find(item=>item.slug===slug);
  const visits=useVisits();
  const location=useLocation();
  const [mode,setMode]=usePageState<'listen'|'watch'|'read'>('entry',location.state?.mode ?? 'read');
  useEffect(()=>{
    if (!lesson) return;
    record(visits,'lesson',lesson.slug);
    const previous=visits.get('library')?.recent ?? [];
    visits.set('library',{recent:[lesson.slug,...previous.filter(id=>id!==lesson.slug)].slice(0,5)});
    // Returning from practice must never restart a recording.
    setMode('read');
  },[lesson,visits,setMode]);
  if (!lesson) return <NotFoundScreen/>;
  return <>
    <Header backTo="/lessons"/>
    <main id="main" tabIndex={-1} className="lesson-enter mx-auto w-full max-w-6xl px-4 py-6 focus:outline-none sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link className="inline-flex min-h-11 items-center font-bold underline" to="/lessons">All lessons</Link>
        <Link className="inline-flex min-h-11 items-center font-bold underline" to="/history">History</Link>
      </div>
      <h1 className="font-display text-4xl leading-tight sm:text-5xl">{lesson.title}</h1>
      <p className="mb-6 mt-2 text-neutralink">{lesson.aim}</p>
      <LessonPlayer lesson={lesson} mode={mode} remember={()=>record(visits,'audio',lesson.slug)}/>
    </main>
  </>;
}

export function LessonsScreen() {
  const [query, setQuery] = usePageState('query','');
  const {hash}=useLocation();
  const legacy=lessons.find(item=>'#'+item.slug===hash);
  if (legacy) return <Navigate replace to={'/lessons/'+legacy.slug}/>;
  const results = lessons.filter(item => matchesWords(query, item.title, item.tags, item.read, item.sceneText, item.tryIt));
  return <><Header backTo="history" />
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-5 py-8">
      <p className="eyebrow text-accent">Watch · Listen · Try</p>
      <h1 className="my-3 font-display text-5xl">Short lessons</h1>
      <p>Pick a moment. Each lesson has a short animation, a question and a guided exercise.</p>
      <div className="my-6 flex flex-wrap items-center gap-4">
        <input type="search" aria-label="Search lessons" placeholder="Search exams, friends, self-doubt…" value={query}
          onChange={event => setQuery(event.target.value)} className="min-h-12 w-full max-w-md rounded-2xl border border-teal/30 bg-white px-4"/>
        <Link to="/history" className="font-bold underline">History</Link>
        <Link to="/sources" className="font-bold underline">Search studies</Link>
        <Link to="/surveys" className="font-bold underline">Survey charts</Link>
      </div>
      <p role="status" className="mb-3 text-sm">{results.length ? results.length+' of '+lessons.length+' lessons' : 'No matching lessons.'}</p>
      {query && <button className="mb-4 min-h-11 underline" onClick={() => setQuery('')}>Clear search</button>}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{results.map(lesson=>{
        const url='/lessons/'+lesson.slug;
        return <article key={lesson.slug} className="lesson-tile flex min-w-0 flex-col overflow-hidden rounded-3xl border border-teal/10 bg-white shadow-soft">
          <Link to={url} className="flex flex-1 flex-col">
            <LessonPoster lesson={lesson}/>
            <div className="px-5 pt-5">
              <h2 className="font-heading text-2xl font-bold leading-tight">{lesson.title}</h2>
              <p className="mt-2 leading-relaxed text-neutralink">{lesson.aim}</p>
            </div>
          </Link>
          <div className="flex flex-wrap items-center gap-2 p-4 text-sm font-bold">
            <Link className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-teal px-3 text-white" to={url} state={{mode:'listen'}}>Listen to lesson</Link>
            <Link className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-cream px-3" to={url} state={{mode:'watch'}}>Animate scene</Link>
            <Link className="inline-flex min-h-11 w-full items-center justify-center underline" to={url}>Read and try</Link>
          </div>
        </article>;
      })}</div>
    </main></>;
}
