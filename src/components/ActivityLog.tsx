import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useVisits } from '../app/visit';
import { activityKey, activityLog, labels, resource, savedLog, saveLog, type Entry } from '../app/activity';
import { removeKey } from '../lib/storage';

export function ActivityLog(){
  const visits=useVisits();
  const [saved,setSaved]=useState(()=>!!savedLog());
  const [items,setItems]=useState(()=>activityLog(visits));
  const [error,setError]=useState(!!visits.get('activity')?.unsaved);
  const [filter,select]=useState('all');
  const filtered=items.filter(item=>filter==='all'||item.kind===filter);
  function update(next:Entry[],persist:boolean){
    if ((persist&&!saveLog(next))||(!persist&&saved&&!removeKey(activityKey))) {
      setError(true); return;
    }
    visits.set('activity',{log:next});
    setError(false);setItems(next);setSaved(persist);
  }
  return <section className="my-6 rounded-3xl border border-teal/10 bg-white p-5 shadow-soft">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-heading text-2xl font-bold">Session history</h2>
      <select className="min-h-11 rounded-xl bg-cream px-3" aria-label="Filter activity" value={filter} onChange={e=>select(e.target.value)}>
        <option value="all">All activity</option>
        {Object.entries(labels).map(([id,title])=><option value={id} key={id}>{title}</option>)}
      </select>
    </div>
    <p className="my-2 max-w-2xl text-sm leading-relaxed">The latest action of each type per activity each day, up to 60 entries. Notes and answers stay out of this list.</p>
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
      <input type="checkbox" checked={saved} onChange={()=>update(items,!saved)} className="h-5 w-5 accent-teal"/>
      Keep this history on this browser
    </label>
    <p className="mb-3 text-sm">{saved?'Anyone using this browser can see this list. Turning this off removes its saved copy.':'This list clears on reload unless you choose to save it.'}</p>
    {error&&<p role="alert">Browser storage could not be updated. Check your browser settings.</p>}
    {!filtered.length?<p className="rounded-xl bg-cream p-4">{items.length?'No matching activity yet.':'Play a story, explore a lesson or try a step to see it here.'}</p>:
      <ol className="max-h-96 divide-y divide-teal/10 overflow-y-auto">{filtered.map(item=>{
        const link=resource(item)!;
        return <li key={item.kind+item.id+item.at} className="flex flex-wrap items-center justify-between gap-2 py-3">
          <Link className="min-w-0 flex-1 basis-44 hover:underline" to={link.to}>
            <strong>{link.title}</strong>
            <span className="block text-sm">{labels[item.kind]} · {new Date(item.at).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})}</span>
          </Link>
          <button className="min-h-11 text-sm underline" onClick={()=>update(items.filter(e=>e!==item),saved)}>Remove</button>
        </li>;
      })}</ol>}
    {items.length>0&&<details><summary className="min-h-11 cursor-pointer py-3 font-bold">Clear session history</summary>
      <button className="min-h-11 underline" onClick={()=>update([],saved)}>Confirm clearing this list</button></details>}
  </section>;
}
