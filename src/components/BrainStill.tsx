const DOTS = Array.from({ length: 150 }, (_, index) => {
  const angle = index * 2.399963;
  const band = index % 10;
  const radius = 16 + band * 10.5;
  return {
    cx: Number((160 + Math.cos(angle) * radius * 1.12).toFixed(1)),
    cy: Number((156 + Math.sin(angle) * radius * 0.8).toFixed(1)),
    r: index % 4 === 0 ? 1.8 : 1.1,
    opacity: 0.3 + (index % 5) * 0.12,
  };
});

/** Static particle-brain illustration shown when 3D or motion is off. */
export function BrainStill() {
  return (
    <svg
      aria-hidden="true"
      data-visual="still"
      viewBox="0 0 320 320"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <radialGradient id="brain-still-glow" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#3E9BD6" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#3E9BD6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="160" cy="156" r="150" fill="url(#brain-still-glow)" />
      <ellipse
        cx="160"
        cy="152"
        rx="118"
        ry="98"
        fill="none"
        stroke="#6FC4F2"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      {DOTS.map((dot, index) => (
        <circle
          key={index}
          cx={dot.cx}
          cy={dot.cy}
          r={dot.r}
          fill="#8FD8FF"
          opacity={dot.opacity}
        />
      ))}
      <g fill="none" stroke="#8FD8FF" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round">
        <path d="M96 132 C120 114 150 118 164 136 C178 152 204 150 220 134" />
        <path d="M92 172 C118 190 148 184 164 166 C182 148 208 154 228 172" />
        <path d="M148 108 C154 130 152 148 148 162" />
      </g>
      <rect x="146" y="242" width="28" height="34" rx="11" fill="#6FC4F2" opacity="0.25" />
    </svg>
  );
}
