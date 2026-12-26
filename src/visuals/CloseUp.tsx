import type { PathId } from '../content/paths';

// Short point-of-view shots. Everything is derived from playback position,
// including the dissolve, so scrubbing never starts an independent animation.
export function CloseUp({path,t,quiet}:{path:PathId;t:number;quiet:boolean}) {
  const fade = Math.max(0,Math.min(1,(t-.13)*10,(.92-t)*10));
  if (!fade) return null;
  const q = Math.min(1,Math.max(0,(t-.23)/.59));
  const ease = q*q*(3-2*q);
  const stage = path==='stage';
  const night = path==='overthinking';
  return <g opacity={fade}>
    <rect width="640" height="360" fill={night?'#292449':stage?'#5c2848':'#613451'}/>
    {Array.from({length:15},(_,i)=><circle key={i} cx={(83*i)%640} cy={(79*i)%360}
      r={6+i%5*6} fill={i%2?'#ffda77':'#d090fc'} opacity={.08+.06*Math.sin(i+5*t)}/>)}
    <g transform={`translate(320 184) scale(${quiet?1:1+.065*ease}) rotate(${quiet?0:-6+5*ease})`}>
      {night ? <>
        <rect x="-122" y="-169" width="244" height="346" rx="32" fill="#181835" stroke="#a08be4" strokeWidth="7"/>
        <rect x="-103" y="-141" width="206" height="295" rx="19" fill="#494174"/>
        <rect x="-36" y="-157" width="72" height="6" rx="3" fill="#a08be4"/>
        {[-116,-53,10].map((y,i)=><g key={y} transform={`translate(${i===1?-87:-48} ${y})`} opacity={.55+.45*Math.cos(13*t-i*1.8)}>
          <rect width="137" height="49" rx="15" fill={i===1?'#b9b2eb':'#ffcbba'}/>
          <path d="M17 18h94M17 31h60" stroke="#553968" strokeWidth="6" strokeLinecap="round"/>
        </g>)}
        {[-1,0,1].map(i=><circle key={i} cx={i*19} cy={99+5*Math.sin(30*t+i)} r="5" fill="#ded1ff"/>)}
        <path d="M155-49q47-25 64 5t-22 56v14m-1 25v5" stroke="#ffdc83" strokeWidth="13" strokeLinecap="round" fill="none" opacity={ease}/>
      </> : <>
        <rect x="-196" y="-104" width="392" height="233" rx="21" fill="#301934" opacity=".52"/>
        <rect x="-196" y="-114" width="392" height="230" rx="17" fill="#ffedc6"/>
        {!stage && Array.from({length:10},(_,i)=><rect key={i} x={i*36-168} y="-127" width="10" height="29" rx="5" fill="#91628b"/>)}
        {[-51,-9,33,75].map(y=><path key={y} d={`M-161 ${y}h322`} stroke="#e9b893" strokeWidth="3"/>)}
        {stage ? <>
          <path d="M-148-68h77m22 0h104m24 0h63" stroke="#85536a" strokeWidth="13" strokeLinecap="round" fill="none" opacity={1-ease}/>
          <path d="M-148-22h55m23 0h92m-170 43h161m24 0h78m-263 42h117" stroke="#c89083" strokeWidth="10" strokeLinecap="round" opacity=".7"/>
          {[-1,1].map(side=><ellipse key={side} cx={side*193} cy="74" rx="46" ry="49" fill="#ffe0b4"/>)}
        </> : <>
          <path d="M-144-25C-141-98-30-86-43-24Q-45-8-89 10V27M-89 57v1" fill="none" stroke="#80526d" strokeWidth="13" strokeLinecap="round"
            pathLength="1" strokeDasharray="1" strokeDashoffset={1-Math.min(1,ease*2)}/>
          <g transform={`translate(${48+42*ease} ${39+5*Math.sin(t*22)}) rotate(38)`}>
            <path d="M-12-29V-207H12V-29L0 0Z" fill="#ffb639"/>
            <path d="M-12-29H12L0 0Z" fill="#dd946b"/><path d="M-5-11H5L0 0Z" fill="#432944"/>
            <ellipse cx="32" cy="-65" rx="44" ry="37" fill="#ffd7a1"/>
          </g>
        </>}
      </>}
    </g>
  </g>;
}
