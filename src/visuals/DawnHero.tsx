import { useDocumentHidden } from '../lib/useDocumentHidden';

interface DawnHeroProps {
  still?: boolean;
}

/**
 * Original dawn illustration for the home hero. Decorative only:
 * no text or controls live here, so the page works without it.
 */
export function DawnHero({ still = false }: DawnHeroProps) {
  const hidden = useDocumentHidden();
  const paused = hidden ? 'visual-paused' : '';
  const driftA = still ? '' : 'cloud-drift-a';
  const driftB = still ? '' : 'cloud-drift-b';
  const swayGrass = still ? '' : 'grass-sway';
  const swayHair = still ? '' : 'hair-sway';

  return (
    <div
      aria-hidden="true"
      data-visual={still ? 'still' : 'animated'}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${paused}`}
    >
      <div className="absolute left-1/2 top-[54%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/45 blur-3xl" />

      <svg
        viewBox="0 0 1200 360"
        className="absolute inset-x-0 bottom-0 h-[260px] w-full sm:h-[320px]"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="dawn-sky-glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#FFE8D6" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="1200" height="360" fill="url(#dawn-sky-glow)" />

        {/* Soft clouds that drift slowly */}
        <g className={driftA} fill="#FFFFFF" fillOpacity="0.55">
          <ellipse cx="210" cy="96" rx="120" ry="26" />
          <ellipse cx="290" cy="78" rx="80" ry="22" />
          <ellipse cx="610" cy="60" rx="90" ry="18" />
        </g>
        <g className={driftB} fill="#FFFFFF" fillOpacity="0.5">
          <ellipse cx="940" cy="120" rx="140" ry="28" />
          <ellipse cx="850" cy="102" rx="76" ry="20" />
        </g>

        {/* Far hills */}
        <path
          d="M0 280 C160 210 300 250 450 272 C610 296 720 220 880 232 C1010 242 1120 214 1200 232 L1200 360 L0 360 Z"
          fill="#8EA6C8"
          fillOpacity="0.6"
        />
        {/* Near hill */}
        <path
          d="M0 318 C190 258 380 290 560 304 C760 320 930 272 1200 296 L1200 360 L0 360 Z"
          fill="#5E7FA8"
        />
        {/* Foreground grass */}
        <path
          d="M0 340 C240 306 520 336 760 330 C930 326 1080 312 1200 322 L1200 360 L0 360 Z"
          fill="#46688F"
        />

        {/* Seated student, facing the horizon with a book */}
        <g>
          <path d="M604 334 C606 290 628 258 668 250 L716 250 C752 258 776 288 780 334 Z" fill="#3E5B82" />
          <path
            d="M716 304 C752 300 800 304 838 318 C846 322 846 332 836 334 L722 334 Z"
            fill="#355074"
          />
          <circle cx="676" cy="224" r="27" fill="#F0C9AE" />
          <path
            className={swayHair}
            d="M648 222 C648 194 670 182 696 184 C704 196 704 214 696 228 C682 216 668 218 656 234 Z"
            fill="#243349"
          />
          <path d="M724 300 L786 292 L800 300 L738 310 Z" fill="#F5F1ED" />
          <path d="M738 310 L800 300 L804 306 L742 316 Z" fill="#E8A87C" />
          <path
            d="M740 302 C752 294 768 292 782 296"
            fill="none"
            stroke="#B98B6A"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>

        {/* Grass blades that sway gently */}
        <g
          className={swayGrass}
          stroke="#2F4F6F"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.7"
        >
          <path d="M120 356 C126 342 130 336 136 330" />
          <path d="M134 356 C138 344 144 338 152 334" />
          <path d="M920 352 C926 338 932 332 940 328" />
          <path d="M936 352 C940 340 948 334 956 330" />
          <path d="M1060 348 C1066 336 1072 330 1080 326" />
          <path d="M420 354 C426 342 432 336 440 332" />
        </g>

        {/* Quiet birds */}
        <g fill="none" stroke="#3E5B82" strokeWidth="2.5" strokeLinecap="round" opacity="0.6">
          <path d="M330 150 C338 144 344 144 350 150 C356 144 362 144 370 150" />
          <path d="M806 78 C812 73 818 73 824 78 C830 73 836 73 842 78" />
        </g>
      </svg>
    </div>
  );
}
