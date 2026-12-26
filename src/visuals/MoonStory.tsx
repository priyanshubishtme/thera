import type {PathId} from '../content/paths';
import {CloseUp} from './CloseUp';
import {EveningSet} from './EveningSet';
import {Mochi} from './Mochi';
import {StoryProps} from './StoryProps';

export type Tone = 'auto'|'settle'|'bright';
export function nightHour(hour:number) { return hour>=19 || hour<6; }
export function MoonStory({path,beat,t,tone,night}:{
  path:PathId;beat:number;t:number;tone:Tone;night:boolean;
}) {
  const dark = path==='overthinking'||night;
  const time = (beat+t)*6;
  const ease = t*t*(3-2*t);
  const gentle = tone==='settle';
  const energy = gentle?.32:tone==='bright'?1.24:night?.74:1;
  const tension = [0,.24,.94,1,.35,0][beat];
  const glance = Math.tanh(4*Math.sin(time*1.45))*.68;
  const zoom = 1+energy*([0,.06,.17,.09,.04,0][beat]+.033*Math.sin(Math.PI*t));
  const tilt = energy*(3*Math.sin(time*2.1)+tension*5-5*ease);
  const rise = path==='stage'&&beat===0 ? (1-Math.min(1,t*2.6))**3*49 : 0;
  const x = 315+energy*6*Math.sin(time*1.4);
  const colour = gentle ? '#70cecd' : tone==='bright' ? '#ffb451' : {stage:'#f38872',ask:'#4dc4b0',overthinking:'#958af4'}[path];
  const drift = gentle ? time*.5 : time;
  // The star leaves its orbit to meet the character as the thought fades.
  const arc = beat===4 ? ease : beat===5 ? 1 : 0;
  const swoop = gentle ? 0 : Math.sin(arc*Math.PI);
  const starX = 165+arc*34-42*swoop+energy*22*Math.sin(drift*1.4);
  const starY = 126+arc*73+84*swoop+energy*14*Math.cos(drift*2.5);
  return <svg aria-hidden="true" data-light={dark?'moon':'sun'} data-tone={tone}
    viewBox="0 0 640 360" className="block h-full w-full">
    <g transform={`translate(320 183) scale(${zoom}) translate(-320 -183)`}>
      <EveningSet path={path} dark={dark}/>
      {gentle && <rect width="640" height="360" fill="#141747" opacity=".25"/>}
      {tone==='bright' && [0,1,2,3,4,5].map(i=>{
        const cycle = (time*.6+i/6)%1;
        return <path key={i} d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12" fill="#fff4ad"
          transform={`translate(${i%2?510+i*14:49+i*19} ${260-189*cycle}) scale(${Math.sin(Math.PI*cycle)})`}/>;
      })}
      {Array.from({length:gentle?6:18},(_,i)=><circle key={i} cx={20+(i*157)%603+energy*7*Math.sin(time+i)}
        cy={30+(i*43)%266+energy*11*Math.cos(time*1.4+i)} r={1+i%4} fill="#fff4a6" opacity={.35+.22*Math.cos(i+time*2)}/>)}
      <g transform={`translate(${x} ${214+rise})`}>
        <Mochi time={time} tension={tension} glance={arc>0 ? -arc : gentle ? glance*.45 : glance} tilt={tilt}
          speaking={path==='stage'&&beat===5&&t>.48&&t<.93}
          sleepy={path==='overthinking'&&beat===5&&t>.65} colour={colour}/>
      </g>
      <StoryProps path={path} beat={beat} t={ease} time={time}/>
      {beat===5 && !gentle && [0,1,2,3,4,5,6,7].map(i=>{
        const spread = Math.min(1,Math.max(0,(t-.08-i*.017)*1.8));
        const angle = i*Math.PI/4;
        const radius = 25+62*(1-(1-spread)**3);
        return <path key={i} d="M0-10Q1 0 8 0Q1 1 0 10Q-1 1-8 0Q-1 0 0-10Z"
          fill={i%2?'#ffe48f':'#fff9ea'}
          transform={`translate(${starX+radius*Math.cos(angle)} ${starY+radius*Math.sin(angle)-24*spread}) rotate(${spread*90}) scale(${Math.sin(spread*Math.PI)})`}/>;
      })}
      <g transform={`translate(${starX} ${starY}) rotate(${energy*11*Math.sin(time*2)+(gentle?0:360*arc)})`}>
        <circle r="41" fill="#ffdb7f" opacity=".12"/><circle r="31" fill="#ffcd54" opacity=".19"/>
        <path d="M-5-23Q0-35 5-23L11-11L24-9Q34-7 24 3L16 10L18 23Q19 32 7 25L0 21L-10 26Q-20 31-17 18L-15 9L-25 0Q-33-9-21-10L-10-12Z"
          fill="#ffda64" stroke="#fff2ad" strokeWidth="3"/>
        <path d={beat===5?'M-10 0q3-6 6 0M4 0q3-6 6 0':'M-7-2v4M7-2v4'} stroke="#6c384b" strokeWidth="4" strokeLinecap="round"/>
        <path d="M-3 6q3 3 6 0" stroke="#6c384b" strokeWidth="2" fill="none"/>
      </g>
      {beat>0&&beat<5&&<g transform={`translate(467 114) scale(${beat===4?1-ease:Math.min(1,t*6)})`}>
        <path d="M-47 24Q-66 0-43-23Q-20-40 30-29Q59-21 53 8Q49 34-25 29L-50 40Z" fill="#fff4db"/>
        {beat===2?<path d="M-11-9C-10-28 21-20 10-5L0 3V6M0 17v1" stroke="#854668" strokeWidth="6" strokeLinecap="round" fill="none"/>:
          [-20,0,20].map((cx,i)=><circle key={i} cx={cx} cy={4*Math.sin(time*5+i)} r="5" fill="#854668"/>)}
      </g>}
    </g>
    {beat===2 && <CloseUp path={path} t={t} quiet={gentle}/>}
  </svg>;
}
