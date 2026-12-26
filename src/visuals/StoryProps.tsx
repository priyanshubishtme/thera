import type { PathId } from '../content/paths';

export function StoryProps({path, beat, t, time}:{path:PathId;beat:number;t:number;time:number}) {
  const stage = path==='stage';
  const night = path==='overthinking';
  const lift = beat===3 ? Math.sin(t*Math.PI)**3 : 0;
  const finish = beat===5?t:0;
  const paw = <g>
    <ellipse rx="31" ry="21" fill="#df927b"/>
    <ellipse cy="-4" rx="31" ry="20" fill="#ffe7c2"/>
    <path d="M-7 15v-7M6 15v-7" stroke="#d98d71" strokeWidth="3" strokeLinecap="round"/>
  </g>;
  return <>
    <path d="M0 293H640V360H0Z" fill={stage?'#702849':'#64354e'}/>
    <path d="M0 293H640" stroke="#ffbf83" strokeWidth="5"/>
    <ellipse cx="323" cy="308" rx="156" ry="17" fill="#291a41" opacity=".4"/>
    {stage ? <>
      <path d="M466 297L465 231L414 189" stroke="#2c1c3d" strokeWidth="10" fill="none"/>
      <g transform="translate(412 186) rotate(38)">
        <rect x="-14" y="-13" width="46" height="26" rx="8" fill="#443568"/>
        <circle r="23" fill="#211f43"/><path d="M-16-4Q-11-20 6-15" stroke="#938abb" strokeWidth="4" fill="none" strokeLinecap="round"/>
      </g>
      <g transform={`translate(306 ${274-(beat===4?t:beat===5?1-t:0)*39}) rotate(${-5+2*Math.sin(time*4)})`}>
        <rect x="-65" y="-34" width="130" height="76" rx="8" fill="#fff1bc"/>
        <path d="M-43-10H44M-43 5H14M-43 20H31" stroke="#df986d" strokeWidth="5" strokeLinecap="round" opacity={beat===2?1-t:1}/>
        <g transform="translate(-70 11)">{paw}</g><g transform="translate(70 11)">{paw}</g>
      </g>
      {[25,118,521,613].map((x,i)=><g key={x} transform={`translate(${x} ${353+10*Math.sin(time*2+i)})`}>
        <path d="M-53 20L-48-54L-16-34Q0-40 16-34L48-54L53 20Z" fill={i%2?'#271c40':'#41214a'}/>
      </g>)}
    </> : night ? <>
      <g transform={`translate(${338+120*finish} ${253+50*finish}) rotate(${8+79*finish})`}>
        <rect x="-36" y="-53" width="72" height="109" rx="13" fill="#72529e" stroke="#d6b7ff" strokeWidth="4"/>
        <circle cx="-20" cy="-37" r="8" fill="#271f43"/>
        <path d="M0 18Q-30-1-14-9Q-5-14 0-6Q6-14 14-9Q30-1 0 18" fill="#ffb398"/>
      </g>
      <g transform={`translate(${376+42*finish} ${266+28*finish})`}>{paw}</g>
      <path d="M0 298Q106 253 226 301T461 311T640 300V360H0Z" fill="#6964ae"/>
      <path d="M0 298Q106 253 226 301T461 311T640 300" fill="none" stroke="#afa3ef" strokeWidth="9"/>
      <g transform="translate(245 282)">{paw}</g>
    </> : <>
      <path d="M186 294Q252 276 320 295Q380 276 460 294L494 346H141Z" fill="#ffe7b7"/>
      <path d="M320 295V346" stroke="#cd8e69" strokeWidth="4"/>
      <path d="M344 305h81m-81 18h56" stroke="#845261" strokeWidth="5" strokeDasharray="1" pathLength="1" strokeDashoffset={1-finish}/>
      <g transform={`translate(${344+81*finish} ${305-21*lift})`}>
        <path d="M0 0L55-82" stroke="#ffae37" strokeWidth="12"/><path d="M0 0L2-14L12-8Z" fill="#352544"/>
        <g transform="translate(19 -31)">{paw}</g>
      </g>
      <g transform="translate(238 292)">{paw}</g>
    </>}
  </>;
}
