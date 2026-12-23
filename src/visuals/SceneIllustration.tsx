import type { PathId } from '../content/paths';

interface SceneIllustrationProps {
  pathId: PathId;
  sceneIndex: number;
  className?: string;
}

/**
 * Original 2D still scenes for the story player. Decorative only:
 * the caption and transcript carry all meaning.
 */
export function SceneIllustration({ pathId, sceneIndex, className = '' }: SceneIllustrationProps) {
  if (pathId === 'stage') return <StageScene sceneIndex={sceneIndex} className={className} />;
  if (pathId === 'ask') return <AskScene sceneIndex={sceneIndex} className={className} />;
  return <OverthinkingScene sceneIndex={sceneIndex} className={className} />;
}

function StageScene({ sceneIndex, className }: { sceneIndex: number; className: string }) {
  const showFigure = sceneIndex !== 2;
  const showNotes = sceneIndex === 4;
  const showHeart = sceneIndex === 3;
  const showStep = sceneIndex === 5;

  return (
    <svg aria-hidden="true" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`h-full w-full ${className}`}>
      <defs>
        <linearGradient id="scene-stage-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#07152F" />
          <stop offset="100%" stopColor="#15305A" />
        </linearGradient>
        <radialGradient id="scene-stage-spot" cx="50%" cy="32%" r="62%">
          <stop offset="0%" stopColor="#FFF1DC" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFF1DC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="400" fill="url(#scene-stage-bg)" />
      <ellipse cx="320" cy="210" rx="250" ry="210" fill="url(#scene-stage-spot)" opacity={showFigure ? 1 : 0.5} />
      <path d="M0 0 H118 C96 96 94 220 120 400 H0 Z" fill="#47202F" />
      <path d="M640 0 H522 C544 96 546 220 520 400 H640 Z" fill="#47202F" />
      <rect x="0" y="0" width="640" height="34" fill="#361824" />
      <rect x="0" y="328" width="640" height="72" fill="#0B1B33" />

      {showStep && (
        <g>
          <circle cx="424" cy="304" r="52" fill="#E8A87C" opacity="0.22" />
          <rect x="392" y="326" width="66" height="16" rx="4" fill="#E8A87C" opacity="0.85" />
        </g>
      )}

      {showFigure && (
        <g>
          <path d="M286 330 C288 270 302 242 320 242 C338 242 352 270 354 330 Z" fill="#E8A87C" />
          <circle cx="320" cy="222" r="25" fill="#F1CDB3" />
          <path d="M295 220 C295 198 308 188 323 188 C334 196 338 210 333 223 C322 213 310 214 302 229 Z" fill="#1C2C45" />
          {showNotes && <rect x="352" y="268" width="24" height="32" rx="3" fill="#F5F1ED" opacity="0.92" />}
          {showHeart && (
            <g fill="none" stroke="#F5F1ED" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
              <circle cx="320" cy="272" r="5" fill="#F5F1ED" stroke="none" />
              <path d="M304 272 C300 262 308 258 314 264" />
              <path d="M336 272 C340 262 332 258 326 264" />
            </g>
          )}
        </g>
      )}

      <g fill="#040D1E">
        <circle cx="62" cy="392" r="36" />
        <circle cx="154" cy="398" r="40" />
        <circle cx="248" cy="394" r="36" />
        <circle cx="340" cy="398" r="40" />
        <circle cx="432" cy="394" r="36" />
        <circle cx="524" cy="398" r="40" />
        <circle cx="606" cy="392" r="36" />
      </g>
    </svg>
  );
}

function AskScene({ sceneIndex, className }: { sceneIndex: number; className: string }) {
  const bubbleOpacity = sceneIndex === 0 ? 0 : sceneIndex === 4 ? 0.35 : 1;
  const showClearQuestion = sceneIndex === 5;
  const showHand = sceneIndex === 3;
  const showClassMates = sceneIndex >= 4;

  return (
    <svg aria-hidden="true" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`h-full w-full ${className}`}>
      <defs>
        <linearGradient id="scene-ask-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#07152F" />
          <stop offset="100%" stopColor="#14335D" />
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill="url(#scene-ask-bg)" />

      <rect x="46" y="44" width="150" height="172" rx="8" fill="#0C2549" stroke="#F5F1ED" strokeOpacity="0.25" strokeWidth="3" />
      <line x1="121" y1="44" x2="121" y2="216" stroke="#F5F1ED" strokeOpacity="0.2" strokeWidth="2" />
      <line x1="46" y1="130" x2="196" y2="130" stroke="#F5F1ED" strokeOpacity="0.2" strokeWidth="2" />
      <circle cx="158" cy="88" r="20" fill="#F5F1ED" opacity="0.85" />

      <rect x="368" y="52" width="216" height="128" rx="8" fill="#0E2C4F" stroke="#F5F1ED" strokeOpacity="0.18" strokeWidth="3" />
      <path d="M392 88 H548 M392 112 H508 M392 136 H530" stroke="#E8A87C" strokeOpacity="0.5" strokeWidth="4" strokeLinecap="round" />

      {showClassMates && (
        <g opacity="0.85">
          {[92, 356, 432, 552].map((x) => (
            <g key={x}>
              <circle cx={x} cy="252" r="17" fill="#2A4A70" />
              <circle cx={x} cy="242" r="13" fill="#D9A98B" />
            </g>
          ))}
        </g>
      )}

      {/* Seated student */}
      <path d="M140 306 C142 264 158 244 178 244 C198 244 214 264 216 306 Z" fill="#E8A87C" opacity="0.92" />
      <circle cx="178" cy="224" r="24" fill="#F0C9AE" />
      <path d="M154 222 C154 202 166 192 182 192 C194 200 198 214 193 227 C184 215 170 215 162 231 Z" fill="#1C2C45" />

      {/* Desk */}
      <rect x="58" y="298" width="204" height="17" rx="6" fill="#1D3F68" />
      <rect x="82" y="315" width="10" height="58" fill="#122C4C" />
      <rect x="228" y="315" width="10" height="58" fill="#122C4C" />

      {showHand && <ellipse cx="238" cy="294" rx="17" ry="8" fill="#F0C9AE" />}
      {showHand && <rect x="264" y="292" width="4" height="12" rx="2" fill="#F5F1ED" opacity="0.6" />}

      {/* Thought bubble */}
      <g opacity={bubbleOpacity}>
        <circle cx="238" cy="170" r="8" fill="#F5F1ED" opacity="0.55" />
        <circle cx="252" cy="146" r="12" fill="#F5F1ED" opacity="0.65" />
        <circle cx="280" cy="112" r="34" fill="#F5F1ED" opacity="0.16" stroke="#F5F1ED" strokeOpacity="0.5" strokeWidth="2" />
        <path d="M268 112 C268 98 292 96 294 110 C295 121 280 124 278 114" fill="none" stroke="#E8A87C" strokeWidth="4" strokeLinecap="round" />
      </g>

      {showClearQuestion && (
        <g>
          <circle cx="292" cy="112" r="58" fill="#E8A87C" opacity="0.16" />
          <rect x="230" y="98" width="124" height="30" rx="15" fill="none" stroke="#E8A87C" strokeWidth="4" />
          <path d="M248 113 H336" stroke="#F5F1ED" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
        </g>
      )}
    </svg>
  );
}

function OverthinkingScene({ sceneIndex, className }: { sceneIndex: number; className: string }) {
  const swirlOpacity = [0.18, 0.55, 0.9, 0.85, 0.45, 0.14][sceneIndex] ?? 0.4;
  const setAside = sceneIndex === 5;

  return (
    <svg aria-hidden="true" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`h-full w-full ${className}`}>
      <defs>
        <linearGradient id="scene-ot-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#07152F" />
          <stop offset="100%" stopColor="#0D2246" />
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill="url(#scene-ot-bg)" />

      <rect x="420" y="42" width="162" height="172" rx="8" fill="#0A1F3E" stroke="#F5F1ED" strokeOpacity="0.22" strokeWidth="3" />
      <circle cx="530" cy="96" r="21" fill="#F5F1ED" opacity="0.88" />
      <circle cx="541" cy="90" r="17" fill="#0A1F3E" />
      <line x1="501" y1="42" x2="501" y2="214" stroke="#F5F1ED" strokeOpacity="0.16" strokeWidth="2" />
      <line x1="420" y1="128" x2="582" y2="128" stroke="#F5F1ED" strokeOpacity="0.16" strokeWidth="2" />

      {/* Bed */}
      <rect x="56" y="300" width="528" height="46" rx="14" fill="#17335A" />
      <rect x="74" y="342" width="20" height="52" rx="6" fill="#0E2545" />
      <rect x="546" y="342" width="20" height="52" rx="6" fill="#0E2545" />
      <rect x="110" y="280" width="150" height="34" rx="16" fill="#DDE6F2" opacity="0.85" />

      {/* Person lying down */}
      <path d="M258 300 C300 264 382 264 436 300 Z" fill="#3E5B82" />
      <circle cx="246" cy="282" r="21" fill="#F0C9AE" />
      <path d="M222 280 C224 262 240 254 258 258 C266 270 264 286 252 294 C246 282 236 278 222 280 Z" fill="#1C2C45" />

      {/* Thought swirls */}
      <g opacity={swirlOpacity} fill="none" stroke="#9FC4E8" strokeWidth="3" strokeLinecap="round">
        <path d="M212 224 C166 204 152 162 184 148 C212 136 232 162 214 178 C200 190 184 178 194 166" />
        <path d="M122 204 C98 162 122 118 164 122" />
        <path d="M252 150 C282 118 324 122 340 152" />
        <path d="M92 132 C62 100 82 58 122 58" />
        <path d="M286 100 C306 76 338 74 356 94" />
      </g>

      {/* Side table and lamp */}
      <rect x="500" y="296" width="84" height="12" rx="4" fill="#1B3C63" />
      <rect x="536" y="308" width="10" height="28" fill="#122C4C" />
      <circle cx="552" cy="264" r="30" fill="#E8A87C" opacity={setAside ? 0.3 : 0.12} />
      <path d="M538 292 L566 292 L560 276 L544 276 Z" fill="#E8A87C" opacity="0.75" />

      {setAside && (
        <g opacity="0.85">
          <circle cx="548" cy="256" r="14" fill="#9FC4E8" opacity="0.35" />
          <circle cx="536" cy="252" r="10" fill="#9FC4E8" opacity="0.3" />
          <circle cx="560" cy="252" r="9" fill="#9FC4E8" opacity="0.3" />
        </g>
      )}
    </svg>
  );
}
