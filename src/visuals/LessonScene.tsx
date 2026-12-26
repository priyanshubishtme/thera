import { LessonDetail } from './LessonDetail';
import { useEffect, useState } from 'react';
import { FilmFrame } from './StoryFilm';
import type { PathId } from '../content/paths';
import { shouldReduceMotion } from '../lib/settings';
import { useDocumentHidden } from '../lib/useDocumentHidden';
import { useHelp } from '../components/HelpSheet';

function StudyDesk({ t }: { t: number }) {
  return <>
    <rect width="480" height="270" fill="#ab503e"/>
    <path d="M0 0H276L114 270H0Z" fill="#df8660"/>
    <circle cx="380" cy="67" r="49" fill="#693b39"/>
    <circle cx="380" cy="63" r="43" fill="#ffe8bc"/>
    {Array.from({length:12},(_,i)=><path key={i} d="M380 26v5" stroke="#763834" strokeWidth="3" transform={'rotate('+30*i+' 380 63)'}/>)}
    <path d="M380 63l-14 7" stroke="#402e32" strokeWidth="5" strokeLinecap="round"/>
    <path d="M380 63V36" stroke="#ba4b39" strokeWidth="3" transform={'rotate('+120*t+' 380 63)'}/>
    <g transform="rotate(-8 175 130)">
      <rect x="45" y="32" width="255" height="188" rx="9" fill="#204949"/>
      <path d="M53 40Q118 31 172 48Q234 28 292 40V205Q221 196 172 213Q117 198 53 205Z" fill="#fff1cb"/>
      <path d="M172 48V213" stroke="#d7b089" strokeWidth="4"/>
      {Array.from({length:7},(_,i)=><path key={i} d={'M72 '+(63+i*18)+'h'+(i%3===1?51:78)} stroke="#d39a70" strokeWidth="5" strokeLinecap="round"/>)}
      <path d="M193 78h76m-76 19h56" stroke="#215353" strokeWidth="6" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1-t}/>
      <g transform={'translate('+(193+76*t)+' 80) rotate(36)'}>
        <path d="M-6 -9v-83h12v83L0 0Z" fill="#ed973a"/><path d="M-6 -9h12L0 0Z" fill="#30313a"/>
      </g>
    </g>
  </>;
}

function Conversation({ t }: { t: number }) {
  return <>
    <rect width="480" height="270" fill="#94c1ad"/>
    <circle cx="220" cy="140" r="120" fill="#ffdaa1"/>
    <path d="M0 160Q102 98 218 167T480 127V270H0Z" fill="#448783"/>
    {[88,300,402].map((x,i)=><g key={x} transform={'translate('+(x+(i===0?40*t:0))+' '+(i===1?155:170)+')'}>
      <path d="M-61 110Q-58 28 0 30Q55 28 61 110" fill={['#c75237','#243c51','#fcc276'][i]}/>
      <rect x="-10" y="9" width="20" height="37" rx="8" fill="#a65840"/>
      <ellipse rx="30" ry="36" fill="#c57b55"/>
      <path d="M-30 8Q-48 -40 -4 -45Q36 -46 32 -8Q9 -8 -11 -21L-21 8Z" fill="#263644"/>
      <path d="M-6 4h1m17 0h1" stroke="#38242a" strokeWidth="4" strokeLinecap="round"/>
      <path d="M-2 16q6 5 13 0" stroke="#733d35" strokeWidth="2" fill="none"/>
    </g>)}
    <g transform={'translate(170 '+(82-18*t)+') scale('+(0.6+0.4*t)+')'}>
      <path d="M0 -28h72a28 28 0 0 1 0 56H19L-8 46L-3 27A28 28 0 0 1 0 -28" fill="#fff8df"/>
      {[14,36,58].map((x,i)=><circle key={x} cx={x} cy={-5*Math.sin(t*16+i)} r="6" fill="#225954"/>)}
    </g>
  </>;
}

function Slide({ t }: { t: number }) {
  return <>
    <rect width="480" height="270" fill="#34395f"/>
    <circle cx="378" cy="95" r="121" fill="#515483"/>
    <rect x="55" y="32" width="348" height="192" rx="14" fill="#161f36"/>
    <rect x="66" y="42" width="326" height="167" rx="6" fill="#fdf0cf"/>
    <path d="M34 222h391l-20 16H54Z" fill="#939bc6"/>
    <path d="M95 79h140m-140 29h95m-95 28h130m-130 28h70" stroke="#515483" strokeWidth="10" strokeLinecap="round"/>
    <path d="M261 170v-34h23v34m10 0v-61h23v61m10 0V78h23v92" fill="#418180"/>
    <path d="M153 121q4 6 8 0t8 0t8 0t8 0" fill="none" stroke="#c04e37" strokeWidth="3" opacity={1-t}/>
    <g transform={'translate('+(301-125*t)+' '+(154-42*t)+')'}>
      <path d="M0 0l38 18l-16 5l-6 16Z" fill="#e37a51" stroke="#422933" strokeWidth="2"/>
    </g>
  </>;
}

// A sequence of character shots and object inserts for each reading.
const cuts: Record<string, number[]> = {
  'exam-pressure': [0,-1,4], 'left-out':[1,2,-1], 'inner-critic':[2,3,4],
  'first-line':[1,2,5], request:[3,-1,5], comparison:[0,-1,2],
  draft:[2,-1,5], conversation:[0,1,-1], 'busy-day':[3,4,-1], example:[0,2,5]
};
export function LessonScene({ path, slug, progress, auto=false }: { path: PathId; slug: string; progress?:number; auto?:boolean }) {
  const limit = slug === 'example' ? 360 : 180;
  const [still] = useState(shouldReduceMotion);
  const [playing, play] = useState(auto && !still);
  const [frame, setFrame] = useState(0);
  const hidden = useDocumentHidden();
  const { isHelpOpen } = useHelp();
  useEffect(() => {
    if (progress !== undefined || hidden || isHelpOpen || frame >= limit) play(false);
  }, [hidden, isHelpOpen, frame, limit, progress]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setFrame(v => Math.min(limit, v+1)), 1000/30);
    return () => window.clearInterval(timer);
  }, [playing,limit]);
  const position = still ? 2.8 : progress ?? frame*3/limit;
  const shot = Math.min(2, Math.floor(position));
  const t = position-shot;
  const beat = (cuts[slug] ?? cuts.example)[shot];
  const Picture = { stage: StudyDesk, ask: Conversation, overthinking: Slide }[path];
  return <div className="relative aspect-video">
    {shot===1 && slug!=='example' ? <LessonDetail slug={slug} t={t}/> : beat < 0 ? <svg aria-hidden="true" viewBox="0 0 480 270" className="h-full w-full"><Picture t={t}/></svg> :
      <FilmFrame path={path} beat={beat} t={t}/>}
    {slug==='example' && <span className="absolute left-3 top-3 rounded-full bg-teal-deep px-3 py-1 text-sm font-bold text-white">
      {['The trigger','The loop','The change'][shot]}</span>}
    {!still && progress===undefined && <button onClick={() => { if (frame === limit) setFrame(0); play(!playing); }}
      className="absolute bottom-3 right-3 min-h-11 rounded-full bg-cream px-4 text-sm font-bold">
      {playing ? 'Pause animation' : frame === limit ? 'Replay animation' : frame ? 'Resume animation' : 'Animate scene'}
    </button>}
  </div>;
}
