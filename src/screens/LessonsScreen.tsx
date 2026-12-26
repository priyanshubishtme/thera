import { useEffect } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { record } from '../app/activity';
import { usePageState, useVisits } from '../app/visit';
import { Header } from '../components/Header';
import { LessonPlayer } from '../components/LessonPlayer';
import { lessons } from '../content/lessons';
import { matchesWords } from '../lib/search';
import '../lessons.css';
import { lessonTiming } from '../content/lessonTiming';
import { scenes } from '../content/lessonScenes';
import { clockTime } from '../components/MediaIcon';
import { Poster } from '../visuals/Film';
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
    <main id="main" tabIndex={-1} className="lesson-enter lesson-page focus:outline-none">
      <div className="lesson-breadcrumb">
        <Link to="/lessons">All lessons</Link>
        <span aria-hidden="true">/</span>
        <span>Lesson {lessons.indexOf(lesson)+1} of {lessons.length}</span>
        <Link to="/history">History</Link>
      </div>
      <h1>{lesson.title}</h1>
      <p className="lesson-aim">{lesson.aim}</p>
      <LessonPlayer lesson={lesson} mode={mode} remember={()=>record(visits,'audio',lesson.slug)}/>
    </main>
  </>;
}

export function LessonsScreen() {
  const [query, setQuery] = usePageState('query','');
  const {hash}=useLocation();
  const legacy=lessons.find(item=>'#'+item.slug===hash);
  if (legacy) return <Navigate replace to={'/lessons/'+legacy.slug}/>;
  const results = lessons.filter(item => matchesWords(query, item.title, item.tags, item.read, item.sceneText, item.tryIt, scenes[item.slug].dilemma));
  return <><Header backTo="history" />
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-5 py-10">

      <h1 className="mb-3 font-display text-5xl sm:text-6xl">Short lessons</h1>
      <p>Watch a short film, consider a question and practise a response.</p>
      <div className="my-6 flex flex-wrap items-center gap-5 border-y border-teal/15 py-4 text-sm">
        <input type="search" aria-label="Search lessons" placeholder="Search exams, friends, self-doubt…" value={query}
          onChange={event => setQuery(event.target.value)} className="min-h-12 w-full mr-auto max-w-md rounded-lg border border-teal/30 bg-white px-4"/>
        <Link to="/history" className="font-bold underline">History</Link>
        <Link to="/sources" className="font-bold underline">Search studies</Link>
        <Link to="/surveys" className="font-bold underline">Survey charts</Link>
      </div>
      <p role="status" className="mb-3 text-sm">{results.length ? results.length+' of '+lessons.length+' lessons' : 'No matching lessons.'}</p>
      {query && <button className="mb-4 min-h-11 underline" onClick={() => setQuery('')}>Clear search</button>}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{results.map(lesson=>{
        const url='/lessons/'+lesson.slug;
        const cues=lessonTiming.female[lesson.slug];
        return <article key={lesson.slug} className="lesson-tile flex min-w-0 flex-col overflow-hidden rounded-xl border border-teal/10 bg-white">
          <Link to={url} className="flex flex-1 flex-col">
            <div className="relative aspect-video overflow-hidden">
              <Poster slug={lesson.slug}/>
              <span className="absolute bottom-3 right-3 rounded bg-black/75 px-2 py-1 text-xs font-bold text-white">{clockTime(cues[cues.length-1])}</span>
            </div>
            <div className="px-5 pt-5">
              <p className="eyebrow mb-2 text-accent">{scenes[lesson.slug].person}’s story</p>
              <h2 className="font-display text-3xl leading-tight">{lesson.title}</h2>
              <p className="mt-2 leading-relaxed text-neutralink">{lesson.aim}</p>
            </div>
          </Link>
          <div className="mx-5 mt-5 flex flex-wrap items-center justify-between gap-1 border-t border-teal/10 py-2 text-sm font-bold">
            <Link className="inline-flex min-h-11 items-center gap-2 hover:underline" aria-label="Listen to lesson" to={url} state={{mode:'listen'}}>
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 17v-5a9 9 0 0 1 18 0v5M3 13h4v8H5q-2 0-2-2ZM21 13h-4v8h2q2 0 2-2Z"/></svg>Listen</Link>
            <Link className="inline-flex min-h-11 items-center gap-2 hover:underline" to={url} state={{mode:'watch'}}><span aria-hidden="true">▶</span>Watch film</Link>
            <Link className="inline-flex min-h-11 items-center hover:underline" to={url}>Read and try</Link>
          </div>
        </article>;
      })}</div>
    </main></>;
}
