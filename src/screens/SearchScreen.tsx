import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Header } from '../components/Header';
import { EVIDENCE } from '../content/evidence';
import { PATHS } from '../content/paths';
import { EXERCISES } from '../content/exercises';
import { SURVEYS } from '../content/surveys';
import { readJson, writeJson } from '../lib/storage';
import { matchesWords } from '../lib/search';
import { lessons } from '../content/lessons';
import { usePageState } from '../app/visit';

const entries = [
  {type:'Diaries',title:'Personal journal',url:'/journal',description:'Write privately and review your patterns.',tags:'diary journal feelings empathy check-in personal insights'},
  {type:'Diaries',title:'Community diary',url:'/community',description:'Share an anonymous entry and offer support.',tags:'diaries community peer anonymous support'},
  ...lessons.map(l => ({type:'Lessons', title:l.title, url:'/lessons/'+l.slug, description:l.sceneText, tags:l.tags+' '+l.read})),
  ...PATHS.flatMap(p => [
    {type:'Stories', title:p.title, url:'/path/'+p.id+'/story', description:p.description,
      tags:{stage:'stage fright public speaking nerves',ask:'asking questions shy classroom',overthinking:'rumination worry thoughts'}[p.id]},
    {type:'Exercises', title:EXERCISES[p.id].title, url:'/path/'+p.id+'/exercise',
      description:EXERCISES[p.id].steps[0], tags:p.title+' '+EXERCISES[p.id].steps.join(' ')},
  ]),
  ...['Colour pause','Notice your surroundings','River patterns','Sort a thought','Reflection cards','Slow breathing'].map((title,i)=>({
    type:'Activities',title,url:'/path/stage/exercise#'+['colour','notice','patterns','sort','reflect','breathe'][i],
    description:'Optional activity available in every journey.',tags:'calming grounding games relaxation creative pause',
  })),
  ...SURVEYS.map(s=>({type:'Surveys',title:s.title,url:'/surveys#'+s.id,description:s.who+' · '+s.year,
    tags:[s.country,s.kind,s.sourceTitle,s.detail,...s.bars.map(b=>b.label)].join(' ')})),
  ...EVIDENCE.map(e=>({type:'Study records',title:e.activity,url:'/sources#'+e.id,
    description:e.sample,tags:[e.id,e.finding,e.limit,e.linkTitle,e.paths.join(' ')].join(' ')})),
];
const key = 'mt:v1:bookmarks';
export function SearchScreen() {
  const [query,setQuery] = usePageState('query','');
  const [savedOnly,setSavedOnly] = usePageState('saved', useLocation().hash==='#saved');
  const [saved,setSaved] = useState(()=>readJson(key,(v):v is string[]=>Array.isArray(v)&&v.every(x=>typeof x==='string'))??[]);
  const [error,setError] = useState(false);
  function toggle(url:string) {
    const next=saved.includes(url)?saved.filter(x=>x!==url):[...saved,url];
    if(writeJson(key,next)){setSaved(next);setError(false);}else setError(true);
  }
  const needle=query.replace(/\bcolouring\b|\bcolor(ing)?\b/gi,'colour').replace(/\banxious\b/gi,'anxi').replace(/\bsleeping\b/gi,'sleep');
  const results=entries.filter(e=>(!savedOnly||saved.includes(e.url+'|'+e.title)) &&
    matchesWords(needle,e.title,e.description,e.tags,e.type));
  return <><Header backTo="history"/><main id="main" tabIndex={-1} className="mx-auto w-full max-w-4xl px-5 py-8">
    <p className="eyebrow text-accent">Thera library</p>
    <h1 className="mt-2 font-display text-5xl">Find something to try</h1>
    <input type="search" value={query} aria-label="Search all resources" placeholder="Search a feeling, activity, university or country"
      onChange={e=>setQuery(e.target.value)} className="my-4 min-h-14 w-full rounded-2xl border border-teal/30 bg-white px-4"/>
    <div className="flex flex-wrap items-center gap-2">
      <button className="min-h-11 rounded-full border border-teal px-4 font-bold aria-pressed:bg-teal aria-pressed:text-white"
        aria-pressed={savedOnly} onClick={()=>setSavedOnly(!savedOnly)}>Saved only ({saved.length})</button>
      {['Public speaking','Exams','India','Games'].map(q=><button key={q} onClick={()=>setQuery(q)} className="min-h-11 px-3 underline">{q}</button>)}
      {(savedOnly||query)&&<button className="min-h-11 font-bold underline" onClick={()=>{setQuery('');setSavedOnly(false);}}>Show everything</button>}
    </div>
    <p className="my-3 text-sm">Bookmarks stay on this browser. Anyone using it can see them.</p>
    {error&&<p role="alert">This browser could not update your bookmarks.</p>}
    <p role="status">{results.length?results.length+' results':'No matches. Try fewer words or show everything.'}</p>
    {Array.from(new Set(results.map(e=>e.type))).map(type=><section key={type} className="my-6">
      <h2 className="mb-2 font-heading text-xl font-bold">{type}</h2>
      <ul className="divide-y divide-teal/15 rounded-3xl bg-white px-5">
        {results.filter(e=>e.type===type).map(e=>{
          const id=e.url+'|'+e.title;
          return <li key={id} className="flex flex-wrap items-center justify-between gap-x-4 py-3">
            <Link className="min-w-0 flex-1 basis-60 py-2 hover:underline" to={e.url}><strong>{e.title} →</strong>
              <span className="mt-1 block text-sm text-neutralink">{e.description}</span></Link>
            <button className="min-h-11 text-sm font-bold underline" onClick={()=>toggle(id)}>
              {saved.includes(id)?'Remove bookmark':'Save resource'}
            </button></li>;
        })}
      </ul>
    </section>)}
  </main></>;
}
