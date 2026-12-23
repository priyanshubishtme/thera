import type { PathId } from '../content/paths';

interface NightSceneProps {
  pathId: PathId;
  variant?: 'intro' | 'story';
  className?: string;
}

const STAR_SEEDS: Record<PathId, Array<[number, number, number]>> = {
  stage: [
    [60, 40, 1.4], [180, 90, 1], [320, 30, 1.6], [460, 70, 1], [540, 150, 1.3],
    [120, 170, 1], [270, 130, 1.2], [410, 180, 1], [590, 60, 1.5], [30, 110, 1],
  ],
  ask: [
    [90, 60, 1.2], [210, 30, 1.5], [360, 80, 1], [500, 40, 1.4], [560, 170, 1],
    [70, 150, 1], [300, 140, 1.6], [430, 110, 1], [250, 200, 1.2], [620, 90, 1],
  ],
  overthinking: [
    [50, 80, 1.5], [150, 30, 1], [290, 60, 1.7], [420, 30, 1], [580, 100, 1.3],
    [100, 190, 1], [340, 170, 1.2], [480, 150, 1.6], [620, 40, 1], [220, 120, 1],
  ],
};

/**
 * Original night landscape used behind the intro and story scenes.
 * Decorative only; text always sits on a scrim above it.
 */
export function NightScene({ pathId, className = '' }: NightSceneProps) {
  const stars = STAR_SEEDS[pathId];
  const glow =
    pathId === 'stage' ? '#E8A87C' : pathId === 'ask' ? '#F2C98B' : '#9FC4E8';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 380"
      preserveAspectRatio="xMidYMax slice"
      className={`absolute inset-0 h-full w-full ${className}`}
    >
      <defs>
        <linearGradient id={`night-sky-${pathId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#07152F" />
          <stop offset="55%" stopColor="#0C2549" />
          <stop offset="100%" stopColor="#123A6B" />
        </linearGradient>
        <radialGradient id={`night-glow-${pathId}`} cx="50%" cy="78%" r="55%">
          <stop offset="0%" stopColor={glow} stopOpacity="0.34" />
          <stop offset="100%" stopColor={glow} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="380" fill={`url(#night-sky-${pathId})`} />
      {stars.map(([cx, cy, r], index) => (
        <circle key={index} cx={cx} cy={cy} r={r} fill="#F5F1ED" opacity={0.55 + (index % 3) * 0.15} />
      ))}

      {/* Moon */}
      <circle cx="520" cy="74" r="26" fill="#F5F1ED" opacity="0.92" />
      <circle cx="531" cy="68" r="22" fill="#0C2549" opacity="0.85" />

      {/* Far mountain ridge */}
      <path d="M0 270 L110 190 L190 240 L290 150 L390 232 L470 196 L560 250 L640 210 L640 380 L0 380 Z" fill="#0A1F3E" />
      {/* Near ridge */}
      <path d="M0 320 L90 270 L210 304 L330 250 L450 300 L560 272 L640 302 L640 380 L0 380 Z" fill="#081A34" />
      {/* Warm ground glow */}
      <rect width="640" height="380" fill={`url(#night-glow-${pathId})`} />

      {/* Warm lights along the valley */}
      <g fill={glow} opacity="0.9">
        {pathId === 'ask' ? (
          <>
            <rect x="150" y="292" width="10" height="14" rx="2" />
            <rect x="174" y="296" width="8" height="10" rx="2" />
            <circle cx="206" cy="306" r="3" />
            <rect x="420" y="300" width="10" height="12" rx="2" />
            <circle cx="448" cy="310" r="3" />
          </>
        ) : (
          <>
            <circle cx="132" cy="300" r="3.4" />
            <circle cx="160" cy="308" r="2.4" />
            <circle cx="182" cy="302" r="3" />
            <circle cx="438" cy="308" r="3.2" />
            <circle cx="462" cy="300" r="2.4" />
            <circle cx="486" cy="310" r="3" />
          </>
        )}
      </g>

      {/* Quiet foreground path */}
      <path d="M250 380 C290 340 330 322 360 316 C392 322 428 342 462 380 Z" fill="#0E2C55" opacity="0.85" />
    </svg>
  );
}
