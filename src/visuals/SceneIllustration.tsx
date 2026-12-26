import { useId } from 'react';
import type { PathId } from '../content/paths';

type Props = {
  pathId: PathId;
  sceneIndex: number;
  progress?: number;
  motion?: 'playing' | 'paused' | 'still';
};

const palettes = {
  stage: ['#49273c', '#df795b', '#ffcc85'],
  ask: ['#67aaa7', '#ffe4ac', '#ef9768'],
  overthinking: ['#182148', '#4e5898', '#df9fa7'],
};

// Each scene is drawn in layers. Motion is opt-in and follows the player.
export function SceneIllustration({ pathId, sceneIndex: n, motion = 'still', progress, }: Props) {
  const id = useId().replace(/:/g, '');
  const palette = palettes[pathId];
  const t = motion === 'still' || progress === undefined ? 0 : Math.min(1, Math.max(0, progress));
  const ease = t*t*(3-2*t);
  const zoom = [1,1.12,1.21,1.33,1.18,1.09,1];
  const scale = progress === undefined || motion === 'still' ? 1 : zoom[n]+(zoom[n+1]-zoom[n])*ease;
  const anchor = {stage:'50% 42%', ask:'47% 48%', overthinking:'39% 54%'}[pathId];
  const transition = motion === 'playing' ? 'transform 260ms linear' : 'none';
  return (
    <svg aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio={progress === undefined ? 'xMidYMid slice' : 'xMidYMid meet'}
      data-visual={motion === 'still' ? 'still' : 'animated'}
      data-motion={motion} className="illustration h-full w-full">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          {palette.map((color, i) => <stop key={color} offset={i / 2} stopColor={color} />)}
        </linearGradient>
        <radialGradient id={id + 'light'}>
          <stop stopColor="#fff1bf" stopOpacity=".78" />
          <stop offset="1" stopColor="#fff1bf" stopOpacity="0" />
        </radialGradient>
        <filter id={id + 'texture'}>
          <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" />
        </filter>
      </defs>
      <g style={{transform: 'scale('+scale+')', transformOrigin: anchor, transition}}>
      <rect width="640" height="360" fill={`url(#${id})`} />
      {pathId === 'stage' && <Stage n={n} glow={id + 'light'} t={ease} />}
      {pathId === 'ask' && <Classroom n={n} t={ease} />}
      {pathId === 'overthinking' && <Midnight n={n} glow={id + 'light'} t={ease} />}
      <g className="motes" fill="#fff1c6">
        {Array.from({ length: 31 }, (_, i) => (
          <circle key={i} cx={(i * 113) % 640} cy={18 + (i * 47) % 190} r={.6 + i % 3 * .55} opacity=".65" />
        ))}
      </g>
      </g>
      <rect width="640" height="360" filter={`url(#${id}texture)`} opacity=".09" />
    </svg>
  );
}

function Stage({ n, glow, t }: { n: number; glow: string; t: number }) {
  return (
    <>
      <circle cx="320" cy="173" r="223" fill={`url(#${glow})`} opacity={n === 2 ? .24 : 1} />
      <path d="M0 276H640V360H0Z" fill="#552e43" />
      {Array.from({length: 12}, (_,i) => <path key={i} d={`M${35+i*52} 276L${-169+i*89} 360`} stroke="#341b37" strokeWidth="2" opacity=".6" />)}
      {[-1,1].map(side => <g key={side} className="story-joint" style={{transform:'rotate('+side*(n===0 ? 14*(1-t) : 0)+'deg)', transformOrigin:'320px 260px'}}>
        <path d={`M${320+side*175} 0h42L389 278H246Z`} fill="#fff6d5" opacity=".13"/>
      </g>)}
      <ellipse cx="320" cy="280" rx="195" ry="16" fill="#ed9664" />
      <g className="spotlight" fill="#ffedbf" opacity={n === 2 ? .16 : .45}>
        <path d="M279 0L131 279Q300 301 509 279L361 0Z" />
        <path d="M315 0L199 279H419L336 0Z" />
      </g>
      {[1, -1].map((side) => (
        <g key={side} transform={side === 1 ? '' : 'translate(640) scale(-1 1)'}>
          <g className="curtain">
            <path d="M0 0H230Q193 111 94 153Q115 188 138 291L0 305Z" fill="#6d283b" />
            <path d="M47 0H174Q170 90 84 142Q131 80 120 0Q116 78 65 144L92 273H35Z" fill="#a43c43" />
            <path d="M0 0H65Q75 82 29 146L68 291H0Z" fill="#401e35" />
            <path d="M5 137L99 148L96 162L4 148Z" fill="#e5a05e" />
          </g>
        </g>
      ))}
      <g className="story-joint" style={{transform:'translateX('+(n===5 ? 23*t : 0)+'px)'}}>
        <path d="M295 199L302 272L288 277H316L321 215L330 276H357L342 269L346 202Z" fill="#282339" />
        <g className="speaker">
          <path d="M308 129L311 105H329L333 133" fill="#995135" />
          <path d="M301 95Q299 117 318 119Q335 121 339 94L333 82H302Z" fill="#bd7050" />
          <path d="M301 106Q290 103 294 90Q287 76 304 74Q312 58 328 70Q352 63 345 89L338 102L335 86Q309 94 303 88Z" fill="#352539" />
          <path d="M310 101h2m13 0h2" stroke="#342539" strokeWidth="3" strokeLinecap="round" />
          <path d={n===5 ? 'M314 110q5 5 10 0' : 'M315 111h7'} stroke="#743832" strokeWidth="1.6" fill="none" strokeLinecap="round"/>
          <path d="M310 123Q318 131 332 123Q358 128 365 183L349 187L343 160L349 210Q324 217 291 209L295 161L284 189L269 183Q281 127 310 123" fill="#245a5a" />
          <path d="M291 210L295 157L300 187L327 212Z" fill="#164345" />
          <path d="M271 184L276 200Q283 208 287 199L283 187M351 187L354 201Q362 210 364 199L363 184" fill="#b86b4d" />
          {n >= 4 && <g className="story-joint" style={{transformOrigin:'356px 195px',transform:'rotate('+(n===4 ? 20-30*t : -10+20*t)+'deg)'}}>
            <path d="M351 181l30 -6l8 43l-34 3Z" fill="#fff4d0" />
            <path d="M358 189l18 -3m-17 9l16 -3m-15 10l11 -2" stroke="#9d634c" strokeWidth="2"/>
          </g>}
          {n === 3 && <path className="heartbeat" d="M319 162C283 137 318 130 319 143C327 126 353 143 319 162" fill="#ffab89" />}
        </g>
      </g>
      <path d="M377 277V168L351 147" stroke="#2c2437" strokeWidth="5" fill="none" />
      <path d="M355 150L343 140" stroke="#2c2437" strokeLinecap="round" strokeWidth="11" />
      {n === 2 && <path className="ink" d="M381 94q24 -27 46 0t40 0m-85 14h37" stroke="#fff4d0" strokeWidth="4" strokeLinecap="round" fill="none" />}
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={`translate(${i * 73} ${(i % 3) * 9 + (n === 1 ? 273 : 310)})`} fill={i % 2 ? '#291b32' : '#3e2437'}>
          <circle r="28" /><path d="M-53 58Q-52 15 0 17T53 58V100H-53Z" />
        </g>
      ))}
    </>
  );
}

function Classroom({ n, t }: { n: number; t: number }) {
  return (
    <>
      <circle cx="128" cy="126" r="51" fill="#fff6cd" />
      <path d="M0 182Q124 96 256 194L427 79V330H0" fill="#7aafa0" />
      <path d="M0 215Q137 120 345 220V318H0Z" fill="#447a72" />
      <g className="story-joint" style={{transform:'translate('+((n+t)*40)+'px,'+(-5*(n+t))+'px)'}} stroke="#325457" fill="none" strokeWidth="2.5" strokeLinecap="round">
        <path d="M47 63q7 -2 12 5q3 -9 11 -11M21 47q6 0 9 4q3 -6 9 -7"/>
      </g>
      <path d="M38 0V241M191 0V241M0 75H362M0 242H356" stroke="#335854" strokeWidth="14" />
      <path d="M360 0H640V324H360Z" fill="#e6be8c" />
      <rect x="391" y="30" width="297" height="163" rx="6" fill="#245554" stroke="#975c41" strokeWidth="10" />
      <path className="ink" d="M425 79q23 -31 40 -1t48 -6m-87 36h94m-94 20h58M546 130l27 -54l26 54Z" stroke="#eff2cc" opacity=".72" fill="none" strokeWidth="4" strokeLinecap="round" />
      <path d="M401 195H640V201H401Z" fill="#a66943" />
      <path d="M0 95L470 277L350 305L0 152Z" fill="#fff2bb" opacity=".24" />
      {n >= 4 && [80, 538].map((x) => (
        <g key={x} transform={`translate(${x} 186)`} fill="#31565a">
          <circle r="26" /><path d="M-51 80Q-50 20 0 19T51 80Z" />
        </g>
      ))}
      <path d="M0 263H640V360H0Z" fill="#88523c" />
      <path d="M0 257H640V275H0Z" fill="#edb870" />
      <path d="M316 253L421 236L468 262L348 266Z" fill="#fff6d7" />
      <g transform="translate(267 0)">
        <path d="M-55 256Q-44 167 11 174Q74 167 97 240L130 247L121 269H18Z" fill="#cb5739" />
        <g className="story-joint" style={{transformOrigin:'16px 180px', transform:'rotate('+(n===2 ? 13*t : n===3 ? 13*(1-t) : n===5 ? 9*t : 0)+'deg)'}}>
          <path d="M-1 181L9 135H41L38 181Z" fill="#a8573a" />
          <path d="M-4 121Q57 78 58 136L66 146L58 150Q58 181 29 165Z" fill="#bf704a" />
          <path d="M42 134h4" stroke="#362e40" strokeWidth="4" strokeLinecap="round" />
          <path d="M-19 169Q-49 112 -5 89Q55 65 64 118Q36 110 23 139L16 129Q1 131 16 150L9 168Z" fill="#23323a" />
          <circle cx="-29" cy="112" r="25" fill="#23323a" />
        </g>
        {n===5 && <path d="M142 260l38 -3" pathLength="1" strokeDasharray="1" strokeDashoffset={1-t} stroke="#40585a" strokeWidth="2"/>}
        <g className={n === 3 ? 'hesitate' : 'story-joint'} style={n===5 ? {transform:'translateX('+24*t+'px)'} : undefined}>
          <path d="M119 248Q153 232 159 258H120Z" fill="#b36142" />
          <path d="M129 222L155 261" stroke="#2c4240" strokeWidth="5" />
        </g>
        <rect x="-70" y="229" width="128" height="139" rx="16" fill="#294353" />
        <path d="M-55 255H44M-55 275H44" stroke="#466070" strokeWidth="6" strokeLinecap="round" />
      </g>
      {n > 0 && n !== 3 && (
        <g className="thought">
          <path d="M120 91Q120 56 158 56H210Q245 56 245 93Q245 128 215 128L224 150L193 128H158Q120 128 120 91" fill="#fff4da" />
          <path className="ink" d={n === 5 ? 'M149 83H215M149 101H198' : 'M170 84C170 61 207 67 194 87L182 97V100M182 112h1'} fill="none" stroke="#2e5d58" strokeWidth="6" strokeLinecap="round" />
          {n === 2 && <path d="M105 65l-19 -10M116 50l-10 -17" stroke="#fff4da" strokeWidth="5" />}
        </g>
      )}
    </>
  );
}

function Midnight({ n, glow, t }: { n: number; glow: string; t: number }) {
  return (
    <>
      <g className="story-joint" style={{transform:'translate('+((n+t)*5)+'px,'+(-4*(n+t))+'px)'}}>
      <circle cx="457" cy="110" r="91" fill={`url(#${glow})`} opacity=".42" />
      <path d="M478 72A40 40 0 1 0 498 131A37 37 0 0 1 478 72" fill="#fff2bf" />
      </g>
      {Array.from({length: 24}, (_,i) => <path key={i} d={`M${134+i*73%413} ${15+i*37%114}v6m-3 -3h6`}
        opacity={.55+.4*Math.sin(i+12*t)} stroke="#fff4cd" strokeWidth="1.4" />)}
      <path d="M0 174L88 140L207 205L390 134L486 186L590 157L640 168V285H0Z" fill="#363e70" />
      {Array.from({ length: 18 }, (_, i) => (
        <g key={i} transform={`translate(${40 * i} ${156 + i * 47 % 68})`}>
          <path d="M0 0H46V130H0Z" fill="#242c56" />
          <path d="M8 16h7M22 16h6M8 29h7" stroke="#ffc982" strokeWidth="5" opacity=".7" />
        </g>
      ))}
      <path d="M50 0V254H589V0M368 0V245M0 248H640" fill="none" stroke="#171e3b" strokeWidth="14" />
      <path d="M0 0H130Q120 100 74 190L116 335H0ZM641 0H565L576 176L529 340H641Z" fill="#312b50" />
      <path d="M0 280H640V360H0Z" fill="#191c38" />
      <path d="M37 279C40 199 144 194 216 247L544 276V317H37Z" fill="#8283ae" />
      <g transform="rotate(18 194 230)">
        <path d="M145 234Q154 171 214 189L235 207L261 216L243 250L179 259Z" fill="#b76c55" />
        <path d="M191 215Q197 179 222 187Q185 159 150 187Q104 199 141 252L194 258L199 241Q172 215 191 215Z" fill="#151e39" />
        <path d={n === 5 ? 'M206 207q5 4 11 -1' : 'M211 206h3'} stroke="#272039" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
      <path className="blanket" d="M214 279Q249 194 314 218Q376 248 426 236Q556 213 570 321H199Z" fill="#445991" />
      <path d="M246 277Q280 228 317 250M437 261Q512 236 544 293" stroke="#7186ba" strokeWidth="4" fill="none" />
      {n < 5 && (
        <g className="thought" fill="none" stroke="#fff2d6" opacity={[.24, .7, 1, 1, .48][n]} strokeWidth="3.5" strokeLinecap="round">
          <path className="ink" d="M222 164C259 135 176 124 194 92C230 36 282 142 233 131C201 121 275 50 313 78C343 104 278 146 288 115Q299 76 345 126" />
          {n === 2 && <path d="M263 52q2 -20 22 -12q10 8 -4 14l-2 6m0 9h1M161 112q2 -20 22 -12q10 8 -4 14l-2 6m0 9h1" />}
          {n === 3 && <path className="ink" d="M163 118C129 -21 372 15 337 96C300 175 206 132 296 95" />}
        </g>
      )}
      {n >= 4 && <circle cx="571" cy="245" r="123" fill={`url(#${glow})`} opacity={n === 5 ? .9-.85*t : .9*t} />}
      <path d="M538 250L551 214H588L600 250Z" fill={n === 4 ? '#ffe8aa' : '#a66d72'} />
      <path d="M570 250V279" stroke="#b78c79" strokeWidth="5" />
    </>
  );
}
