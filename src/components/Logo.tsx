import { copy } from '../content/copy.en';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-display text-[34px] leading-none tracking-tight text-teal ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 32 32" className="h-9 w-9 shrink-0">
        <circle cx="16" cy="16" r="15" fill="#1B5E5E" />
        <path
          d="M16 6.5c.8 4 2.7 6 6.8 6.8-4.1.8-6 2.7-6.8 6.8-.8-4.1-2.7-6-6.8-6.8 4.1-.8 6-2.8 6.8-6.8Z"
          fill="#E8A87C"
        />
        <circle cx="21.6" cy="21.4" r="2" fill="#F5F1ED" />
      </svg>
      <span>{copy.app.name}</span>
    </span>
  );
}
