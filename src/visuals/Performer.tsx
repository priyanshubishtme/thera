import type { PathId } from '../content/paths';

// The pivot at the collar keeps the head attached when looking down at the page.
export function Performer({ path, beat, t }: { path: PathId; beat: number; t: number }) {
  const stage = path === 'stage', night = path === 'overthinking';
  const ink = '#271e35', skin = '#d78154', shadow = '#a0483d';
  const shirt = night ? '#a99bd4' : stage ? '#279590' : '#ef9841';
  const shade = night ? '#655c96' : stage ? '#15636a' : '#bb533a';
  const resolve = beat === 5 ? t : 0;
  const worry = beat === 2 || beat === 3;
  const clock = beat + t;
  const blink = Math.abs(t-.39)<.017 || Math.abs(t-.88)<.013;
  const gaze = beat === 1 ? 4*t : worry ? -3*t : 2;
  const tilt = (worry ? 9 : -3) + Math.sin(clock*6)*2 + (night ? 7 : 0);
  const speech = stage && resolve > .45 ? 5*Math.abs(Math.sin(t*48)) : 0;
  const lift = path === 'ask' && beat === 3 ? 17*Math.sin(t*Math.PI) : 0;
  return <g transform={`translate(0 ${2*Math.sin(clock*8)})`}>
    {stage && <path fill={ink} d="M-31-87Q-90-113-79-46T-99 36Q-29 52-25-14Z"/>}
    <path fill={shade} d="M-82 126Q-93 7-21-5H19Q83-2 85 126Z"/>
    <path fill={shirt} d="M-44 126L-63 16Q-44-6-9-6Q68-9 65 54L62 126Z"/>
    <path fill="none" stroke="#ffe2a9" strokeWidth="5" d="M-31 0Q-11 37 25 0"/>
    <path fill={shadow} d="M-18-49V-1Q-2 20 15 2V-47Z"/>
    <g transform={`rotate(${tilt} 0 -15)`}>
      <path fill={ink} d="M-36-39Q-83-103-42-136Q3-175 50-132Q76-109 45-65Z"/>
      <path fill={skin} d="M-34-90Q-30-135 39-118Q55-109 51-76L57-62L50-59Q46-20 18-23Q-40-25-34-90"/>
      <path fill={shadow} d="M-30-90Q-12-32 23-23Q-35-23-34-72"/>
      <path fill={ink} d="M-41-73Q-63-142 13-143Q64-143 62-96Q41-97 22-119Q12-94-22-89L-26-69Z"/>
      {!stage && [-40,-19,4,27,45].map((x,i)=><circle key={x} cx={x} cy={-119-Math.sin(i*.8)*16} r="20" fill={ink}/>)}
      <circle cx="-33" cy="-65" r="13" fill={skin}/>
      <path d="M-40-65q6-10 12 1" stroke={shadow} strokeWidth="3" fill="none"/>
      {stage && <circle cx="-35" cy="-51" r="5" fill="#ffda87"/>}
      <ellipse cx="0" cy="-56" rx="13" ry="6" fill="#c55243" opacity=".58"/>
      {[6,39].map((x,i)=><g key={x} transform={`translate(${x} -75)`}>
        <path d="M-9-11q7-5 16-1" stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" transform={`rotate(${worry ? i ? 24 : -24 : 0})`}/>
        {blink ? <path d="M-7 0q7 5 14 0" stroke={ink} strokeWidth="3" fill="none"/> :
          <g><ellipse rx="9" ry="8" fill="#ffefd4"/><circle cx={gaze} r="6" fill={ink}/><circle cx={gaze+2} cy="-2" r="2" fill="white"/></g>}
        {night && <circle r="16" stroke="#64373e" fill="none" strokeWidth="3"/>}
      </g>)}
      <path d={`M14-43q10 ${worry ? -5 : 3+resolve*8} 20 0`} fill="none" stroke="#682e32" strokeWidth={3+speech} strokeLinecap="round"/>
    </g>
    <path d={`M-58 32L-48 96L${49+(!stage?74*resolve*resolve*(3-2*resolve):0)} 89`} stroke={shade} strokeWidth="44" fill="none" strokeLinecap="round"/>
    <g transform={`translate(${48+(!stage?74*resolve*resolve*(3-2*resolve):0)} ${90-lift})`}>
      <path fill={skin} d="M-8-16Q13-31 34-18L51-3Q55 9 37 4L24 11H-8Z"/>
      <path d="M20-11L37 4" stroke={shadow} strokeWidth="2"/>
    </g>
  </g>;
}
