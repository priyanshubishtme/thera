import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { EvidenceLink } from './EvidenceLink';

const shapes = ['Leaf','Moon','Drop'];
const patterns = [[0,1,0],[2,2,1,0],[1,0,2,1,2]];
const prompts = ['What is one thing you want someone to understand?', 'Which detail of the situation do you know for sure?', 'What could you ask for in one sentence?'];
const thoughts = [
  ['My friend has not replied yet.', 'Observation', 'The message has no reply. The reason is still unknown.'],
  ['They must be annoyed with me.', 'Guess', 'This assigns a feeling without hearing from them.'],
  ['I could ask if they have time to talk.', 'Possible action', 'This names something you could choose to do.'],
];

function Pattern() {
  const [round, setRound] = useState(0);
  const [step, setStep] = useState(0);
  const [hint, setHint] = useState(false);
  const row = patterns[round];
  return <>
    <p>Follow the shapes from left to right. Choose the matching name below each time.</p>
    <ol className="my-4 flex flex-wrap gap-2">{row.map((shape,i)=>
      <li key={i} aria-current={step===i?'step':undefined} className={'rounded-xl p-2 text-center text-sm '+(i<step?'bg-teal text-white':i===step?'bg-peach text-peach-ink':'bg-cream')}>
        <svg viewBox="0 0 40 40" className="mx-auto w-9" aria-hidden="true">
          <path fill="currentColor" d={['M6 32Q0 5 34 5Q36 36 6 32M6 32L28 11L9 32Z','M26 4A17 17 0 1 0 36 28A17 17 0 0 1 26 4','M20 2Q46 34 20 38Q-6 34 20 2'][shape]}/>
        </svg>{shapes[shape]}
      </li>)}</ol>
    <p aria-live="polite">{step===row.length?'Pattern complete':hint?'Look at the highlighted shape and try again.':'Shape '+(step+1)+' of '+row.length}</p>
    <div className="my-3 flex flex-wrap gap-2">
      {step===row.length?<button className="min-h-11 underline" onClick={()=>{setRound((round+1)%patterns.length);setStep(0);}}>Another pattern</button>:
        shapes.map((name,i)=><button key={name} className="min-h-11 rounded-full bg-teal px-4 text-white" onClick={()=>{
          setHint(row[step]!==i);
          if(row[step]===i)setStep(step+1);
        }}>{name}</button>)}
    </div>
  </>;
}

function Sort() {
  const [index,setIndex] = useState(0);
  const [choice,setChoice] = useState('');
  const [sentence,category,feedback] = thoughts[index];
  return <>
    <p>Which description fits this sentence?</p>
    <blockquote className="my-4 rounded-xl bg-cream p-4 font-display text-2xl">{sentence}</blockquote>
    <div className="flex flex-wrap gap-2">
      {thoughts.map(([,name])=><button key={name} aria-pressed={name===choice} className="min-h-11 rounded-xl border border-teal px-3 aria-pressed:bg-teal aria-pressed:text-white" onClick={()=>setChoice(name)}>{name}</button>)}
    </div>
    {choice && <p className="mt-3" aria-live="polite">{choice===category?'Yes. ':'Consider “'+category+'”. '}{feedback}</p>}
    <button className="min-h-11 underline" onClick={()=>{setIndex((index+1)%thoughts.length);setChoice('');}}>{index===2?'Start again':'Next sentence'}</button>
  </>;
}

export function PracticeCards() {
  const [index,setIndex] = useState(0);
  const { hash } = useLocation();
  return <>{['River patterns','Sort a thought','Reflection cards'].map((name,i)=>{
    const id=['patterns','sort','reflect'][i];
    return <details key={id} id={id} open={hash==='#'+id} className="mt-4 scroll-mt-36 rounded-3xl border border-teal/15 bg-white p-5">
      <summary className="min-h-11 cursor-pointer font-heading text-xl font-bold">{name}</summary>
      {i===0?<Pattern/>:i===1?<Sort/>:<>
        <p>Take a moment to answer privately. You do not have to type anything.</p>
        <p aria-live="polite" className="my-3 rounded-2xl bg-cream p-5 font-display text-2xl">{prompts[index]}</p>
        <button className="min-h-11 underline" onClick={()=>setIndex((index+1)%prompts.length)}>Another question</button>
      </>}
      <p className="mt-3 text-sm text-neutralink">Original practice idea. The related research covers a broader concept and did not test this activity.</p>
      <EvidenceLink evidenceIds={[[ 'E10' ],['E6'],['E3']][i]}/>
    </details>;
  })}</>;
}
