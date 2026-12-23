import { copy } from '../content/copy.en';
import { useHelp } from './HelpSheet';

export function HelpButton({
  className = '',
  tone = 'light',
}: {
  className?: string;
  tone?: 'light' | 'dark';
}) {
  const { openHelp } = useHelp();
  return (
    <button
      type="button"
      onClick={openHelp}
      aria-haspopup="dialog"
      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-2.5 sm:px-4 text-sm font-bold shadow-sm transition-colors ${
        tone === 'dark'
          ? 'border-cream/30 bg-white/10 text-cream hover:border-cream/60'
          : 'border-teal/25 bg-white text-teal hover:border-teal/50'
      } ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
      </svg>
      {copy.nav.help}
    </button>
  );
}
