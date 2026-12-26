import {useState} from 'react';
import {insight, type Entry} from '../lib/journal';

export function JournalInsights({entries}:{entries:Entry[]}){
  const [range,setRange]=useState(7);
  const data=insight(entries,range);
  return <section className="journal-insights">
    <h2>Patterns in my entries</h2>
    <div className="diary-options">
      {[7,30].map(n=><button key={n} aria-pressed={range===n} onClick={()=>setRange(n)}>Last {n} days</button>)}
    </div>
    <p className="mt-4">{data.count} {data.count===1?'entry':'entries'} across {data.days} {data.days===1?'day':'days'}</p>
    {data.count>0 ? <>
      {data.moods.length>0&&<h3>Feelings I selected</h3>}
      {data.moods.map(row=><div className="mood-row" key={row.label}>
        <span>{row.label}</span><meter aria-label={row.label} value={row.count} max={data.count}/><span>{row.count}</span>
      </div>)}
      {data.habits.length>0&&<><h3>What I practised</h3>
        <ul>{data.habits.map(row=><li key={row.label} className="flex justify-between py-1">{row.label}<strong>{row.count}</strong></li>)}</ul></>}
      <h3>Empathy reflections</h3>
      <p>{data.empathy? `You used the empathy prompt in ${data.empathy} of ${data.count} entries. What did you notice about your own needs?`:
        'Try the empathy prompt to reflect on both sides of a conversation.'}</p>
    </>:<p className="mt-4">Save a reflection to see how often you choose a feeling or practise a skill.</p>}
    <p className="mt-5 border-t border-black/10 pt-3 text-sm">Only your selected prompts, feelings and tags are counted. Your text stays unread by this tool. These counts cannot measure empathy or mental health.</p>
  </section>;
}
