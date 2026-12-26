import { useEffect, useState } from 'react';
import type { PathId } from '../content/paths';
import { shouldReduceMotion } from '../lib/settings';
import { useDocumentHidden } from '../lib/useDocumentHidden';
import { useHelp } from '../components/HelpSheet';
import { STORY_TIMELINES } from '../content/storyTimeline';
import { Film } from './Film';

export function LessonScene({path}:{path:PathId}){
  const limit=12;
  const [still]=useState(shouldReduceMotion);
  const [playing,play]=useState(false);
  const [clock,setClock]=useState(0);
  const hidden=useDocumentHidden();
  const {isHelpOpen}=useHelp();
  useEffect(()=>{
    if(hidden || isHelpOpen || clock>=limit)play(false);
  },[hidden,isHelpOpen,clock,limit]);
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
  // Each explanation shows the start, difficulty and response in four seconds each.
  const phase=Math.min(2,Math.floor(clock/4));
  const seconds=STORY_TIMELINES[path].starts[phase*2]+.18+clock-phase*4;
  return <div className="relative aspect-video overflow-hidden bg-teal-deep">
    <Film slug={path} playing={playing} speed={1} seconds={seconds} still={still}/>
    <span className="absolute left-3 top-3 rounded-md bg-black/70 px-3 py-1 text-sm font-bold text-white">
      {['The trigger','The loop','The change'][phase]}</span>
    <button onClick={()=>{if(clock>=limit)setClock(0);play(!playing);}}
      className="absolute bottom-3 right-3 min-h-11 rounded-full bg-white px-5 text-sm font-bold text-teal-deep shadow-md hover:bg-cream">
      {playing?'Pause film':clock>=limit?'Replay film':clock?'Resume film':'Watch film'}
    </button>
  </div>;
}
