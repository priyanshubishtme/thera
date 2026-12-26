import { useEffect, useId, useState, type RefObject } from 'react';
import type { PathId } from '../content/paths';
import { MoonStory, type Tone } from './MoonStory';
import { Performer } from './Performer';
import { FilmSet } from './FilmSet';

type Frame = { path: PathId; beat: number; t: number };

export function FilmFrame({path, beat, t}: Frame) {
  const id = useId().replace(/:/g,'');
  const stage = path === 'stage', night = path === 'overthinking';
  const time = beat+t;
  const ease = t*t*(3-2*t);
  const zoom = [1, .97, 1.36, 1.23, 1.08, 1.02][beat]+.055*ease;
  const y = 207+(stage && beat===0 ? 69*(1-ease) : 0);
  const x = (night ? 288 : 308) - 24*Math.sin(time*.56);
  return <svg aria-hidden="true" viewBox="0 0 640 360" className="block h-full w-full">
    <defs>
      <radialGradient id={id}>
        <stop stopColor={night?'#b47575':stage?'#fd995e':'#ffe59e'}/>
        <stop offset="1" stopColor={night?'#252047':stage?'#672039':'#4a908c'}/>
      </radialGradient>
    </defs>
    <g transform={`translate(320 168) scale(${zoom}) translate(-320 -168)`}>
      <FilmSet path={path} time={time} light={`url(#${id})`}/>
      {stage && beat===3 && [0,.5].map(offset=><circle key={offset} cx={x+22} cy="241" r={35+140*((t*6+offset)%1)}
        stroke="#ffcb99" strokeWidth="3" fill="none" opacity={.75*(1-(t*6+offset)%1)}/>)}
      <g transform={`translate(${x} ${y})`}>
        {stage && <path fill="#241d36" d="M-76 108H76L84 260H-84Z"/>}
        <Performer path={path} beat={beat} t={t}/>
        {stage ? <>
          <g transform={`translate(103 ${65-(beat===4?ease:beat===5?1-ease:0)*52}) rotate(-12)`}>
            <rect x="-20" y="-22" width="86" height="64" rx="5" fill="#fff3c7"/>
            <path stroke="#b68667" strokeWidth="4" d="M-9-8h53M-9 4h42M-9 16h27" opacity={beat===2?1-ease:1}/>
          </g>
          <path d="M167 126V15L97-43" stroke="#34233a" strokeWidth="9" fill="none"/>
          <path d="M94-47l22 18" stroke="#171830" strokeWidth="26" strokeLinecap="round"/>
        </> : <>
          <path d="M-460 101H460V190H-460Z" fill={night?'#583951':'#975248'}/>
          <path d="M-35 85L136 81L214 126L-7 134Z" fill="#ffeac2"/>
          <path d="M53 95h74m-54 13h76" stroke="#72557d" strokeWidth="4" pathLength="1" strokeDasharray="1" strokeDashoffset={beat===5?1-ease:1}/>
          <g transform={`translate(${53+74*(beat===5?ease:0)} 95)`}>
            <path d="M0 0l41-68" stroke="#ef9832" strokeWidth="7"/>
            <path d="M-2 4L0-6L5-3Z" fill="#362333"/>
            <path fill="#d78154" d="M-24-26Q-8-37 9-33L22-26Q27-18 17-17L9-20Q26-6 10-5L-26-9Z"/>
            <path d="M-3-25L9-20" fill="none" stroke="#a0483d" strokeWidth="2"/>
          </g>
          {night && <g transform={`rotate(${beat===5?ease*12:0} -6 130)`}>
            <path d="M-6 130L-35 85L-140 94L-177 142Z" fill="#f8c893"/>
          </g>}
        </>}
      </g>
      {!stage && beat<5 && <g transform={`translate(${x+157} ${104+6*Math.sin(time*5)}) scale(${beat===4?1-ease:beat===0?ease:1})`}>
        <path d="M-50-32H42Q70-32 70 0T42 32H-27L-60 54L-49 32Q-77 32-77 0T-50-32Z" fill="#fff0cc"/>
        {beat===2 ? <path d="M-16-9C-16-31 23-27 13-8L0 3V7M0 18v1" stroke="#904740" strokeWidth="7" strokeLinecap="round" fill="none"/> :
          [-24,0,24].map((cx,i)=><circle key={cx} cx={cx} cy={6*Math.sin(time*9+i)} r="6" fill="#53334d"/>)}
      </g>}
      {!night && [17,123,527,635].map((cx,i)=><g key={cx} transform={`translate(${cx} ${288+26*Math.sin(i)})`}>
        <path d="M-70 110Q-74 12 0 19Q70 20 73 110" fill={i%2?'#313049':'#173943'}/>
        <circle r="46" fill="#261d35"/>
        <ellipse cx={(i<2?1:-1)*40} cy="8" rx="8" ry="13" fill="#ab5840" opacity={beat===1?ease:beat>1?1:0}/>
        <path d="M-28-20Q-8-49 21-25" fill="none" stroke="#49334c" strokeWidth="6" strokeLinecap="round"/>
      </g>)}
    </g>
  </svg>;
}

// Media events arrive only a few times a second. Sample the local audio clock
// between them so a seek, a slow voice and a pause all land on the same pose.
export function StoryFilm({ audio, start, length, playing, still, tone, night, ...frame }: Frame & {
  audio: RefObject<HTMLAudioElement | null>; start: number; length: number; playing: boolean; still: boolean; tone: Tone; night: boolean;
}) {
  const [sample, setSample] = useState(frame.t);
  useEffect(()=>{
    if (!playing || still) return;
    let handle = 0;
    let last = -100;
    function draw(now: number) {
      const node = audio.current;
      if (node && !node.paused && now-last >= 1000/48) {
        last = now;
        setSample(Math.min(1,Math.max(0,(node.currentTime-start)/length)));
      }
      handle = requestAnimationFrame(draw);
    }
    handle = requestAnimationFrame(draw);
    return ()=>cancelAnimationFrame(handle);
  },[playing,still,audio,start,length]);
  const fraction = playing && Math.abs(sample-frame.t)<.09 ? sample : frame.t;
  return <div className="illustration h-full w-full" data-visual={still?'still':'animated'} data-motion={still?'still':playing?'playing':'paused'}>
    <MoonStory {...frame} night={night} tone={tone} t={still ? .72 : fraction}/>
  </div>;
}
