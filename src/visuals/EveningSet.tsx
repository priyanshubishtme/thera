import { memo, useId } from 'react';
import type { PathId } from '../content/paths';

export const EveningSet = memo(function EveningSet({path, dark}: {path:PathId; dark:boolean}) {
  const id = useId().replace(/:/g,'');
  const stage = path==='stage';
  const colours = dark ? ['#151539','#41428b','#ac6999','#ffa975'] :
    ['#52509a','#d477a3','#ffab7c','#ffe295'];
  const glow = `url(#${id}lamp)`;
  return <>
    <defs>
      <linearGradient id={id+'sky'} x2=".1" y2="1">
        {colours.map((c,i)=><stop key={c} offset={i/3} stopColor={c}/>)}
      </linearGradient>
      <radialGradient id={id+'lamp'}>
        <stop stopColor="#ffeba6"/><stop offset=".26" stopColor="#ffbf64" stopOpacity=".6"/>
        <stop offset="1" stopColor="#ff868b" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={id+'velvet'}>
        <stop stopColor="#34153e"/><stop offset=".48" stopColor="#a53864"/><stop offset="1" stopColor="#581a50"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill={`url(#${id}sky)`}/>
    <circle cx="491" cy="87" r="119" fill={glow}/>
    {dark ? <path d="M509 48A44 44 0 1 0 534 113A44 44 0 0 1 509 48" fill="#fff2c3"/> :
      <circle cx="491" cy="87" r="42" fill="#fff3ca"/>}
    {Array.from({length:56},(_,i)=><circle key={i} cx={(i*137)%640} cy={(i*i*9+17*i)%192} r={i%4*.52+.45} fill="#fff2d1" opacity=".76"/>)}
    {stage ? <>
      {[0,1].map(side=><g key={side} transform={side?'translate(640 0) scale(-1 1)':''}>
        {[0,1,2,3].map(i=><path key={i} transform={`translate(${-28*i} 0)`} d="M0 0H167Q129 138 67 199L125 360H0Z" fill={`url(#${id}velvet)`}/>)}
        <path d="M0 185L76 194" stroke="#ffb964" strokeWidth="12"/>
        <path d="M151 0L310 360H475L192 0Z" fill="#fff3b0" opacity=".15"/>
      </g>)}
      <path d="M0 0Q320 120 640 0" stroke="#6e3455" fill="none" strokeWidth="3"/>
      {Array.from({length:17},(_,i)=><g key={i} transform={`translate(${40*i} ${(16-i)*i*.94})`}>
        <circle r="22" fill={glow}/><circle r="5" fill="#fff9bb"/>
      </g>)}
    </> : <>
      {[0,1].map(row=><g key={row} transform={`translate(${row*-14} ${row*48})`}>
        {Array.from({length:17},(_,i)=><g key={i} transform={`translate(${i*41} ${163+32*Math.sin(i*18+row)})`}>
          <rect width="42" height="200" fill={row?'#302952':'#51447b'}/>
          {[0,1,2,3].map(j=><path key={j} d={`M8 ${13+j*19}h7v9H8Zm17 0h7v9h-7Z`} fill={j===i%4?'#ffd88a':'#9a89cf'} opacity={j===i%4?1:.42}/>)}
        </g>)}
      </g>)}
      <path d="M0 0V294H640V0M95 0V294M556 0V294" fill="none" stroke="#241e46" strokeWidth="14"/>
      <path d="M0 0H70L206 294H137ZM159 0H193L329 294H295Z" fill="#fff2c3" opacity=".09"/>
      <circle cx="113" cy="207" r="134" fill={glow}/>
      <path d="M117 205V294M83 290H150" stroke="#55304a" strokeWidth="11" strokeLinecap="round"/>
      <path d="M87 166H146L170 222H62Z" fill="#ffb465"/>
      <ellipse cx="116" cy="222" rx="54" ry="7" fill="#fff2b3"/>
    </>}
  </>;
});
