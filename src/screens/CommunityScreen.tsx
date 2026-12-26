import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Header} from '../components/Header';
import {DiaryNav} from '../components/DiaryNav';

interface Post {
  id:string;body:string;created:number;mine:number;reported:number;
  heard:number;relate:number;support:number;signal:number|null;
}
type Action='join'|'list'|'post'|'signal'|'report'|'remove'|'erase';
const reactions=['I hear you','I can relate','Rooting for you'];
const notices:Record<Action,string>={
  join:'Diary opened.',list:'Up to date.',post:'Entry shared.',signal:'Response updated.',
  report:'Entry hidden for everyone and flagged for review.',remove:'Entry removed.',
  erase:'Your posts and responses were removed from this server.',
};

export function CommunityScreen(){
  const [posts,show]=useState<Post[]|null>(null);
  const [mine,filter]=useState(false);
  const [text,write]=useState('');
  const [review,preview]=useState(false);
  const [busy,wait]=useState(false);
  const [notice,say]=useState('');
  const [error,warn]=useState('');
  const [confirm,ask]=useState('');
  const [agreed,agree]=useState(false);
  async function request(action:Action,fields:Record<string,unknown>={}){
    wait(true);say('');warn('');
    try{
      const response=await fetch('/api/diary',{
        method:'POST',headers:{'Content-Type':'application/json','X-Thera':'diary'},
        credentials:'same-origin',cache:'no-store',body:JSON.stringify({action,...fields}),
        signal:AbortSignal.timeout(12000),
      });
      if(!response.headers.get('content-type')?.includes('application/json'))
        throw new Error('Diary unavailable');
      const result=await response.json();
      if(!response.ok){
        if(response.status===401){show(null);agree(false);}
        warn(result.error||'Could not update the diary.');return;
      }
      if(!Array.isArray(result.posts))throw new Error('Invalid response');
      show(action==='erase'?null:result.posts);
      if(action==='post'||action==='erase'){write('');preview(false);filter(false);}
      if(action==='erase')agree(false);
      ask('');say(notices[action]);
    }catch{
      warn('Community diary is unavailable. Check the local review server and refresh before resending. Your personal journal still works.');
    }finally{wait(false);}
  }
  const visible=(posts??[]).filter(post=>!mine||post.mine);
  return <><Header backTo="/journal"/>
    <main id="main" tabIndex={-1} className="diary">
      <DiaryNav/>
      <h1>Community diary</h1>
      <p className="diary-lead">A space for adults in this local review to share an everyday moment and offer support. No public profile. No direct messages.</p>
      <div className="diary-columns">
        <section className="diary-panel">
          {posts===null?<><h2>Before you join</h2>
            <p className="mt-3">Anyone using this review server can read what you share. Your name is hidden, but details you write could identify you. The operator can access posts. Readers may copy them.</p>
            <p className="mt-3">This browser receives a cookie for up to 30 days. Your posts and responses expire with it. Remove them here before clearing cookies. People using your browser can manage them.</p>
            <label className="my-5 flex items-start gap-3">
              <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[#915432]" checked={agreed} onChange={e=>agree(e.target.checked)}/>
              I am 18 or older and understand who can read these posts.
            </label>
            <button className="diary-primary" disabled={!agreed||busy} onClick={()=>request('join',{adult:true})}>Open community diary</button>
          </>:<>
            <h2>{review?'Review your shared entry':'Share an everyday moment'}</h2>
            <p className="mt-2">This editor starts blank. Your personal journal stays separate.</p>
            {review?<><blockquote className="my-4 whitespace-pre-wrap break-words rounded-lg bg-cream p-4">{text}</blockquote>
              <p>Check for identifying details. Sharing makes this visible immediately to everyone in the diary.</p>
              <div className="mt-4 flex flex-wrap gap-5">
                <button disabled={busy} className="diary-primary" onClick={()=>request('post',{body:text,confirmed:true})}>Share anonymously</button>
                <button disabled={busy} className="underline" onClick={()=>{preview(false);warn('');}}>Edit before sharing</button>
              </div></>:<>
              <label className="mt-4 block font-bold" htmlFor="shared-entry">Community entry</label>
              <textarea id="shared-entry" rows={5} maxLength={800} disabled={busy} value={text} spellCheck={false} autoComplete="off"
                placeholder="Something I tried today…" onChange={e=>write(e.target.value)}/>
              <div className="flex items-center justify-between gap-4">
                <button disabled={busy||!text.trim()} className="diary-primary" onClick={()=>preview(true)}>Preview entry</button>
                <span>{text.length} / 800</span>
              </div>
            </>}
          </>}
          <p role="status" className="mt-3 font-bold">{busy?'Updating…':notice}</p>
          {error&&<p className="mt-3" role="alert">{error}</p>}
        </section>
        <aside className="journal-insights">
          <h2>Sharing guidelines</h2>
          <ul className="my-4 list-disc space-y-2 pl-5">
            <li>Use fictional examples during review. Leave out names, locations, handles, links and contact details.</li>
            <li>Speak for yourself. Avoid graphic details, diagnoses or treatment advice.</li>
            <li>Report harmful posts to hide them. Entries appear before review. Nobody monitors this space continuously.</li>
          </ul>
          <p>For urgent support, use Help at the top of the page. This diary cannot provide emergency support.</p>
          <Link className="mt-3 inline-flex min-h-11 items-center underline" to="/privacy">Privacy and limits</Link>
          {posts&&<details className="diary-row"><summary>Remove my community data</summary>
            <p>This removes all posts and responses for this browser session. It also ends this session.</p>
            <button disabled={busy} className="font-bold underline" onClick={()=>request('erase')}>Confirm removal and leave</button>
          </details>}
        </aside>
      </div>
      {posts&&<section className="diary-panel mt-6" aria-label="Diary entries">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2>{mine?'My shared entries':'Recent entries'}</h2>
          <div className="diary-options">
            <button aria-pressed={!mine} onClick={()=>filter(false)}>Everyone</button>
            <button aria-pressed={mine} onClick={()=>filter(true)}>My posts</button>
            <button disabled={busy} onClick={()=>request('list')}>Refresh</button>
          </div>
        </div>
        {!visible.length&&<p className="mt-4">{mine?'No shared entries from this browser.':'No entries yet. You can read without sharing.'}</p>}
        {visible.map(post=><article key={post.id} className="diary-row">
          <h3 className="font-bold">{post.mine?'You':'Anonymous'} · {new Date(post.created).toLocaleDateString()}{post.reported?' · Hidden for review':''}</h3>
          <p className="my-3 max-w-prose whitespace-pre-wrap break-words">{post.body}</p>
          <div className="diary-options">
            {reactions.map((label,index)=>{
              const count=[post.heard,post.relate,post.support][index];
              return post.mine?<span key={label}>{label} · {count}</span>:
                <button key={label} disabled={busy} aria-pressed={post.signal===index} onClick={()=>request('signal',{id:post.id,signal:post.signal===index?null:index})}>{label} · {count}</button>;
            })}
          </div>
          {confirm===post.id?<div className="mt-2 flex flex-wrap gap-4">
            <button disabled={busy} className="font-bold underline" onClick={()=>request(post.mine?'remove':'report',{id:post.id})}>
              {post.mine?'Confirm deletion':'Report and hide for everyone'}
            </button>
            <button onClick={()=>ask('')}>Cancel</button></div>:
            <button disabled={busy} className="text-sm underline" onClick={()=>ask(post.id)}>{post.mine?'Delete post':'Report post'}</button>}
        </article>)}
      </section>}
    </main>
  </>;
}
