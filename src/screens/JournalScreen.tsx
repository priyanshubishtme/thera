import {useRef,useState,useEffect} from 'react';
import {Header} from '../components/Header';
import {DiaryNav} from '../components/DiaryNav';
import {JournalInsights} from '../components/JournalInsights';
import {blankEntry,feelings,getEntries,localDay,practices,prompts,saveEntries,type Entry} from '../lib/journal';

export function JournalScreen(){
  const [entries,setEntries]=useState(getEntries);
  const [draft,setDraft]=useState(blankEntry);
  const [message,announce]=useState('');
  const [error,setError]=useState('');
  const [query,search]=useState('');
  const [removing,remove]=useState('');
  const editor=useRef<HTMLTextAreaElement>(null);
  const [pending,replace]=useState<Entry>();
  const list=entries??[];
  const initial=list.find(e=>e.id===draft.id)??blankEntry();
  const dirty=JSON.stringify(initial)!==JSON.stringify(draft);

  useEffect(()=>{
    if(pending)document.getElementById('discard-changes')?.focus();
  },[pending]);
  function start(entry:Entry){
    setDraft(entry);replace(undefined);remove('');announce('');setError('');
    editor.current?.focus();
  }
  function commit(next:Entry[]){
    const problem=saveEntries(list,next);
    setError(problem);
    if(problem)return false;
    setEntries(next);remove('');replace(undefined);
    return true;
  }
  function save(){
    if(!draft.body.trim()||!draft.day||draft.day>localDay())return;
    const item={...draft,id:draft.id||crypto.randomUUID(),body:draft.body.trim()};
    const next=[item,...list.filter(e=>e.id!==item.id)].sort((a,b)=>b.day.localeCompare(a.day));
    if(commit(next)){
      setDraft(blankEntry());search('');
      announce(draft.id?'Changes saved on this browser.':'Entry saved on this browser.');
    }
  }
  const shown=list.filter(e=>[e.day,e.prompt,e.feeling,e.body,...e.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <><Header backTo="/"/>
    <main id="main" tabIndex={-1} className="diary">
      <DiaryNav/>
      <h1>Personal journal</h1>
      <p className="diary-lead">For your own reflections. Saved entries stay in this browser and are visible to anyone who uses it. Nothing here is sent to the community.</p>
      <div className="diary-columns">
        <div className="min-w-0">
          <section className="diary-panel">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2>{draft.id?'Edit entry':'New entry'}</h2>
              <input type="date" aria-label="Entry date" value={draft.day} max={localDay()} onChange={e=>setDraft({...draft,day:e.target.value})}/>
            </div>
            <fieldset><legend>Choose a prompt</legend>
              <div className="diary-options">{prompts.map(p=><button key={p.label}
                aria-pressed={draft.prompt===p.label} onClick={()=>setDraft({...draft,prompt:p.label})}>{p.label}</button>)}</div>
            </fieldset>
            <label htmlFor="reflection" className="mt-5 block font-heading text-xl font-bold">{prompts.find(p=>p.label===draft.prompt)?.question}</label>
            <textarea id="reflection" rows={7} maxLength={6000} value={draft.body} ref={editor} autoComplete="off" spellCheck={false}
              placeholder="Start with one thing you noticed…"
              onChange={e=>{announce('');setDraft({...draft,body:e.target.value});}}/>
            <p className="text-sm text-neutralink">Save before leaving this page. Unsaved drafts disappear.</p>
            <fieldset><legend>How did it feel? <small>Optional</small></legend>
              <div className="diary-options">{feelings.map(f=><button key={f} aria-pressed={draft.feeling===f}
                onClick={()=>setDraft({...draft,feeling:draft.feeling===f?'':f})}>{f}</button>)}</div>
            </fieldset>
            <fieldset><legend>What did you practise? <small>Choose any</small></legend>
              <div className="diary-options">{practices.map(tag=><button key={tag} aria-pressed={draft.tags.includes(tag)}
                onClick={()=>setDraft({...draft,tags:draft.tags.includes(tag)?draft.tags.filter(t=>t!==tag):[...draft.tags,tag]})}>{tag}</button>)}</div>
            </fieldset>
            {entries===null&&<p role="alert">Saved entries could not be read. Saving is disabled to protect your existing data.</p>}
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button disabled={!draft.body.trim()||!draft.day||draft.day>localDay()||!entries} onClick={save}
                className="diary-primary">{draft.id?'Save changes':'Save entry'}</button>
              {(dirty||draft.id)&&<button className="underline" onClick={()=>dirty?replace(blankEntry()):start(blankEntry())}>Cancel</button>}
            </div>
            {pending&&<div tabIndex={-1} id="discard-changes" className="mt-4 rounded-xl bg-cream p-3"><p>Discard your unsaved changes?</p>
              <button className="mr-4 underline" onClick={()=>start(pending)}>Discard changes</button>
              <button onClick={()=>replace(undefined)}>Keep writing</button></div>}
            <p role="status">{message}</p>
          </section>
          {error&&<p role="alert" className="my-4">{error}</p>}
        </div>
        <JournalInsights entries={list}/>
      </div>
      <section className="diary-panel mt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2>Past entries</h2>
          <input type="search" aria-label="Search my journal" placeholder="Search entries, dates or tags" value={query} onChange={e=>search(e.target.value)}/>
        </div>
        {shown.length===0&&<p className="mt-4">{query?'No matching entries.':'Your saved entries will appear here.'}</p>}
        {shown.map(e=><details className="diary-row" key={e.id}>
          <summary>{[e.day,e.prompt,e.feeling].filter(Boolean).join(' · ')}</summary>
          <p className="whitespace-pre-wrap break-words">{e.body}</p>
          <p className="mt-2 text-sm">{e.tags.join(' · ')}</p>
          {removing===e.id?<><button className="mr-5 underline" onClick={()=>{
            if(commit(list.filter(item=>item.id!==e.id))){
              if(draft.id===e.id)setDraft(blankEntry());
              announce('Entry deleted.');
            }
          }}>Confirm deletion</button><button onClick={()=>remove('')}>Keep entry</button></>:
          <><button className="mr-5 underline" onClick={()=>{
            if(dirty){replace(e);editor.current?.focus();}else start(e);
          }}>Edit entry</button><button className="underline" onClick={()=>remove(e.id)}>Delete entry</button></>}
        </details>)}
      </section>
    </main>
  </>;
}
