import { useEffect, useState } from 'react';
import type { PathId } from '../content/paths';
import { shouldReduceMotion } from '../lib/settings';
import { useDocumentHidden } from '../lib/useDocumentHidden';
import { useHelp } from '../components/HelpSheet';
import { Film } from './Film';

interface Props {
  path: PathId; slug: string; progress?:number; auto?:boolean;
  narrated?:boolean; rate?:number;
}

export function LessonScene({path,slug,progress,auto=false,narrated=false,rate=1}:Props){
  const example=slug==='example';
  const limit=example?12:18;
  const [still]=useState(shouldReduceMotion);
  const [playing,play]=useState(auto && !still);
  const [clock,setClock]=useState(0);
  const hidden=useDocumentHidden();
  const {isHelpOpen}=useHelp();
  useEffect(()=>{
    if(progress!==undefined || hidden || isHelpOpen || clock>=limit)play(false);
  },[progress,hidden,isHelpOpen,clock,limit]);
  useEffect(()=>{
    if(!playing)return;
    let last=performance.now();
    const timer=window.setInterval(()=>{
      const now=performance.now();
      const delta=(now-last)/1000;
      last=now;
      setClock(value=>Math.min(limit,value+delta));
    },100);
    return ()=>window.clearInterval(timer);
  },[playing,limit]);
  const seconds=progress===undefined?clock:progress*6;
  return <div className="relative aspect-video overflow-hidden bg-teal-deep">
    <Film slug={example?path:slug} playing={progress===undefined?playing:narrated} speed={rate} seconds={seconds} still={still}/>
    {example && <span className="absolute left-3 top-3 rounded-md bg-black/70 px-3 py-1 text-sm font-bold text-white">
      {['The trigger','The loop','The change'][Math.min(2,Math.floor(clock/4))]}</span>}
    {!still && progress===undefined && <button onClick={()=>{if(clock>=limit)setClock(0);play(!playing);}}
      className="absolute bottom-3 right-3 min-h-11 rounded-full bg-white px-5 text-sm font-bold text-teal-deep shadow-md hover:bg-cream">
      {playing?'Pause film':clock>=limit?'Replay film':clock?'Resume film':'Watch film'}
    </button>}
  </div>;
}
