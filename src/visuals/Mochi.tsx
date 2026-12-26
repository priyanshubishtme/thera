import { useId } from 'react';

type Pose = {
  time: number; tension: number; glance: number; tilt: number;
  speaking: boolean; sleepy: boolean; colour: string;
};

// Local origin at the bottom of the cheeks. Ear rotations hinge at the skull.
export function Mochi({time, tension, glance, tilt, speaking, sleepy, colour}: Pose) {
  const id = useId().replace(/:/g,'');
  const sin = Math.sin;
  const phase = time % 3.65;
  const blink = Math.min(1, Math.abs(phase-2.41)*9, Math.abs((time%8)-5.1)*11);
  const open = sleepy ? 0 : blink;
  const ink = '#472944';
  const bob = sin(time*3.3)*2.4;
  const ear = sin(time*12)*Math.pow(Math.max(0,sin(time*2.2)),6)*10;
  return <g transform={`translate(0 ${bob})`}>
    <defs>
      <radialGradient id={id+'fur'} cx=".35" cy=".22" r=".82">
        <stop stopColor="#fffdf2"/><stop offset=".69" stopColor="#ffe7c2"/><stop offset="1" stopColor="#eaa085"/>
      </radialGradient>
      <linearGradient id={id+'coat'} x2=".25" y2="1">
        <stop stopColor={colour}/><stop offset="1" stopColor="#43315d"/>
      </linearGradient>
      <linearGradient id={id+'eye'} x2="0" y2="1">
        <stop stopColor="#251e3b"/><stop offset=".68" stopColor="#49304c"/><stop offset="1" stopColor="#ae5851"/>
      </linearGradient>
    </defs>
    <path d="M-79 114Q-80-26 0-23Q80-26 79 114" fill={`url(#${id}coat)`}/>
    <path d="M-59 64Q-82 30-53 5M59 64Q82 30 53 5" fill="none" stroke={colour} strokeWidth="18" strokeLinecap="round"/>
    <path d="M-31 12L-22 65M31 12L22 61" fill="none" stroke="#fff3d3" strokeWidth="4" strokeLinecap="round"/>
    <g transform={`rotate(${tilt} 0 0)`}>
      <ellipse cy="3" rx="78" ry="21" fill="#351741" opacity=".28"/>
      {[-1,1].map(side=><g key={side} transform={`scale(${side} 1) rotate(${tension*23+ear*side} 64 -104)`}>
        <path d="M22-125Q71-191 82-160Q94-122 84-79Z" fill="#ef9a63" stroke="#ffdda1" strokeWidth="3"/>
        <path d="M43-122Q69-162 73-147L76-105Z" fill="#db6368"/>
      </g>)}
      <path d="M-94-61C-94-125-48-140 0-140S94-125 94-61Q111 9 0 10Q-111 9-94-61" fill={`url(#${id}fur)`}/>
      <path d="M-74-119Q-34-153 28-138Q14-113-5-103L-5-119Q-27-96-46-97L-39-113Q-65-104-83-104Z" fill="#f4a567"/>
      <g transform={`translate(${glance*6} ${tension*4})`}>
        {[-1,1].map(side=><g key={side} transform={`translate(${side*39} -58)`}>
          <ellipse cx={side*17} cy="22" rx="17" ry="8" fill="#fa8782" opacity=".65"/>
          <path d="M-10-26Q0-30 10-26" stroke="#a65146" strokeWidth="4" strokeLinecap="round" fill="none" transform={`rotate(${side*(tension*25-6)} 0 -27)`}/>
          {open<.18 ? <path d="M-11 0Q0 9 11 0" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round"/> :
          <g transform={`translate(${glance*4} 0) scale(1 ${open})`}>
            <ellipse rx="13" ry="17" fill={`url(#${id}eye)`}/>
            <circle cx="-4" cy="-6" r="5" fill="#fff"/>
            <circle cx="5" cy="6" r="2.7" fill="#ffd695"/>
          </g>}
          <path d={`M${side*39} 14l${side*26} -6m${side*-27} 14l${side*21} 4`} stroke="#995960" strokeWidth="2" fill="none" strokeLinecap="round"/>
        </g>)}
        <path d="M-6-44Q0-47 6-44Q3-35 0-36Q-4-36-6-44" fill="#924652"/>
        {speaking ? <ellipse cy="-26" rx="8" ry={4+Math.abs(sin(time*13))*5} fill={ink}/> :
          <path d={tension>.5?'M-6-25Q0-31 6-25':'M-13-33Q-9-24 0-33Q9-24 13-33'} stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round"/>}
      </g>
    </g>
  </g>;
}
