import { filmCuts } from '../content/filmCuts';
import { useEffect, useRef, useState } from 'react';

export type Tone = 'auto'|'settle'|'bright';
export const nightHour = (hour:number) => hour>=19 || hour<6;

export function Poster({slug}:{slug:string}) {
  return <img src={'/films/'+slug+'.jpg'} alt="" loading="lazy" width="960" height="540"
    className="block h-full w-full object-cover" data-visual="still"/>;
}

// One local contact sheet per film. No motion or decoding is required to
// show each change of scene in reduced-motion mode or on a video error.
export function SceneFrame({slug,seconds}:{slug:string;seconds:number}){
  const starts=filmCuts[slug];
  const [broken,setBroken]=useState(false);
  if(!starts || broken)return <Poster slug={slug}/>;
  const shot=Math.max(0,starts.filter(time=>time<=seconds+.0001).length-1);
  return <span className="relative block h-full w-full overflow-hidden" data-visual="still" data-shot={shot}>
    <img src={'/films/'+slug+'-shots.webp'} alt="" onError={()=>setBroken(true)}
      className="absolute max-w-none" style={{width:'300%',height:'400%',
        left:-(shot%3)*100+'%',top:-Math.floor(shot/3)*100+'%'}}/>
  </span>;
}

type Props = {
  slug:string; playing:boolean; still:boolean; seconds:number; speed:number;
  tone?:Tone; night?:boolean;
};

// Let the video decoder advance between audio updates. Correct the clock after
// seeking or buffering without forcing the decoder to seek on every render.
export function Film({slug,playing,still,seconds,speed,tone='auto',night=false}:Props) {
  const ref=useRef<HTMLVideoElement>(null);
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    const video=ref.current;
    if(!video || !ready || failed || still) return;
    const delta=Math.abs(video.currentTime-seconds);
    if(delta>(playing?.42:.075))video.currentTime=Math.min(seconds,video.duration);
    if(video.playbackRate!==speed)video.playbackRate=speed;
  },[seconds,ready,speed,playing,failed,still]);
  useEffect(()=>{
    const video=ref.current;
    if(!video || !ready || failed || still)return;
    if(playing)video.play().catch(error=>{if(error.name!=='AbortError')setFailed(true);});
    return ()=>video.pause();
  },[ready,playing,failed,still]);
  const grade=tone==='settle'?'saturate(.64) brightness(.87)':tone==='bright'?'saturate(1.2) brightness(1.1)':night?'brightness(.9)':'none';
  return <div className="absolute inset-0" data-light={night?'moon':'sun'} data-tone={tone}
    data-visual={still||failed?'still':'animated'} style={{filter:grade}}>
    {still||failed ? <SceneFrame slug={slug} seconds={seconds}/> :
      <video ref={ref} className="block h-full w-full object-cover" aria-hidden="true"
        muted playsInline preload="metadata" poster={'/films/'+slug+'.jpg'}
        src={'/films/'+slug+'.mp4'} onLoadedMetadata={()=>setReady(true)} onError={()=>setFailed(true)}/>}
  </div>;
}
