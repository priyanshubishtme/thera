import { useDocumentHidden } from '../lib/useDocumentHidden';

function Pines({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
      {[0.64, 1, 0.48, 0.76, 0.55].map((height, i) => (
        <g key={i} transform={`translate(${i * 39} ${i % 2 * 7}) scale(${height})`}>
          <path d="M-3 0L0 -196L4 0Z" />
          {[24, 53, 88, 127, 166].map((h, j) => (
            <path key={h} transform={`translate(0 ${-h}) scale(${1 - j * .17})`}
              d="M0 -86Q-8 -48 -29 -37L-20 -38Q-29 -24 -45 -19L-29 -16L-53 1L-18 -4L-23 1L0 -6L29 2L24 -4L53 0L32 -16L43 -14Q20 -34 18 -40L29 -34Q9 -52 0 -86" />
          ))}
        </g>
      ))}
    </g>
  );
}

export function DawnHero({ still = false }: { still?: boolean }) {
  const hidden = useDocumentHidden();
  return (
    <div aria-hidden="true" data-visual={still ? 'still' : 'animated'}
      className={`absolute inset-0 overflow-hidden ${hidden ? 'visual-paused' : ''}`}>
      <svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice"
        className="absolute bottom-0 right-0 h-[53%] w-full sm:h-full sm:w-[76%]">
        <defs>
          <linearGradient id="sky" x2="0" y2="1">
            <stop stopColor="#a3ced0" />
            <stop offset=".34" stopColor="#ffddae" />
            <stop offset=".62" stopColor="#f6a578" />
            <stop offset=".63" stopColor="#f4c492" />
            <stop offset="1" stopColor="#4b9997" />
          </linearGradient>
          <radialGradient id="haze">
            <stop stopColor="#fff8cb" />
            <stop offset="1" stopColor="#ffdb9b" stopOpacity="0" />
          </radialGradient>
          <filter id="paper">
            <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch" />
          </filter>
        </defs>
        <rect width="1000" height="560" fill="url(#sky)" />
        <circle cx="582" cy="225" r="225" fill="url(#haze)" />
        <circle cx="582" cy="225" r="73" fill="#fff9da" />
        <g fill="#fff6df" opacity=".6" className={still ? '' : 'cloud-drift-a'}>
          <path d="M150 155Q213 149 314 146Q347 121 368 132Q411 96 459 140Q485 139 492 149L598 154Z" />
          <path d="M589 106L685 100Q710 88 735 92Q784 57 820 87Q848 70 888 96L974 102Z" />
          <path d="M440 196L510 188L621 195L531 198Z" />
        </g>
        <path fill="#d99b80" d="M0 204L224 180L347 260L422 234L478 266L511 262L561 284L664 217L699 229L776 170L976 208L1000 362H0Z" />
        <path fill="#997e7a" d="M288 274L408 253L482 280L532 293L623 265L646 269L785 211L818 214L980 135L1000 362H288Z" />
        <path fill="#598889" d="M0 167L157 189L221 244L309 230L416 278L457 277L560 314L686 292L793 257L877 185L1000 166V352H0Z" />
        <path fill="#306a70" d="M0 190Q190 243 245 286L365 302L527 344L700 318L831 269L1000 217V359H0Z" />
        <path fill="#ffdda4" d="M0 350L380 351L508 339L783 350L1000 349V362H0Z" />
        <g strokeLinecap="round" className={still ? '' : 'cloud-drift-b'}>
          {Array.from({ length: 46 }, (_, i) => (
            <path key={i} d={`M${529 + Math.sin(i * 33) * (28 + i)} ${355 + i * 4}h${24 + i % 7 * 10}`}
              stroke={i % 4 ? '#fff2bb' : '#ffbc85'} strokeWidth={i % 3 + 1} opacity={.96 - i / 61} />
          ))}
          {Array.from({ length: 48 }, (_, i) => (
            <path key={i} d={`M${225 + (i * 83) % 623} ${360 + i * 4}h${28 + i % 4 * 17}`}
              stroke="#fff1ca" strokeWidth="1.6" opacity=".41" />
          ))}
        </g>
        <path d="M0 219Q202 323 415 383L0 400Z" fill="#285b60" />
        <Pines x={315} y={365} scale={.24} color="#285b60" />
        <path d="M1000 245Q855 287 752 350L674 363L1000 372Z" fill="#234f54" />
        <Pines x={745} y={359} scale={.28} color="#234f54" />
        <Pines x={817} y={346} scale={.54} color="#234f54" />
        <g transform="translate(609 400)">
          <g className={still ? '' : 'float-slower'}>
            <path d="M-44 -1Q-12 4 43 -2L31 8L-33 9Z" fill="#193f46" />
            <path d="M-1 -7V-87L-36 -7Z" fill="#fff8df" />
            <path d="M5 -7V-76Q21 -54 35 -8Z" fill="#ce684d" />
            <path d="M2 0V-93" stroke="#784d3c" strokeWidth="2" />
          </g>
          <path d="M-52 15H41M-20 20H11M5 25H48" stroke="#fff2bb" strokeWidth="2" />
        </g>
        <g fill="none" stroke="#374d50" strokeLinecap="round" strokeWidth="2.4" className={still ? '' : 'cloud-drift-b'}>
          <path d="M430 96Q441 94 449 103Q454 92 466 90M486 71Q494 71 500 77Q507 69 513 69M472 117Q480 117 485 122Q490 115 499 114" />
        </g>
        <path fill="#215252" d="M1000 259L892 350L847 364L731 420L1000 431Z" />
        <Pines x={800} y={398} scale={.62} color="#215252" />
        <path fill="#123e41" d="M1000 341L935 391L896 426Q735 460 705 518L537 560H1000Z" />
        <Pines x={871} y={462} scale={1.38} color="#123e41" />
        <Pines x={756} y={516} scale={.52} color="#123e41" />
        <path fill="#366e64" d="M0 388Q305 405 477 502L691 560H0Z" />
        <path fill="#174644" d="M0 435Q315 423 523 560H0Z" />
        <g fill="#e7a265">
          {Array.from({ length: 36 }, (_, i) => (
            <ellipse key={i} cx={710 + i * 8} cy={551 - i * 2 - (i * 39) % 34} rx={2 + i % 4} ry={3 + i % 5} />
          ))}
        </g>
        <rect width="1000" height="560" filter="url(#paper)" opacity=".115" />
      </svg>
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#f5f1ed_47%,transparent_65%)] sm:bg-[linear-gradient(90deg,#f5f1ed_24%,#f5f1edec_35%,#f5f1ed00_62%)]" />
    </div>
  );
}
