import { Link, useLocation, useNavigate } from 'react-router-dom';
import { copy } from '../content/copy.en';
import { HelpButton } from './HelpButton';
import { Logo } from './Logo';

interface HeaderProps {
  backTo?: string | 'history';
  tone?: 'light' | 'dark';
}

/**
 * Every screen uses this header, so Help is always one tap away.
 * Inner screens show Back beside Help and Settings; the home header shows the logo.
 */
export function Header({ backTo, tone = 'light' }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const onDark = tone === 'dark';

  const goBack = () => {
    const index = window.history.state?.idx;
    const canPop = typeof index === 'number' ? index > 0 :
      location.key !== 'default' && !location.state?.directEntry;
    if (canPop) navigate(-1);
    else navigate(backTo === 'history' ? '/' : backTo ?? '/', { replace: true, state: { directEntry: true } });
  };

  return (
    <header className="safe-top mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-4 pb-2">
      {backTo ? (
        <button
          type="button"
          onClick={goBack}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 pr-4 text-sm font-bold ${
            onDark ? 'text-cream hover:bg-white/10' : 'text-teal hover:bg-teal/5'
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          {copy.nav.back}
        </button>
      ) : (
        <Link
          to="/"
          aria-label={`${copy.app.name}, ${copy.nav.home}`}
          className="inline-flex min-h-[44px] items-center rounded-full py-1"
        >
          <Logo />
        </Link>
      )}

      <div className="flex items-center gap-2">
        {backTo && (
          <Link to="/" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-sm font-bold underline-offset-4 hover:underline">
            {copy.nav.home}
          </Link>
        )}
        <HelpButton tone={tone} />
        {location.pathname !== '/settings' && <Link
          to="/settings"
          aria-label={copy.nav.settings}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-sm font-medium shadow-sm transition-colors ${
            onDark
              ? 'border-cream/30 bg-white/10 text-cream hover:border-cream/60'
              : 'border-teal/25 bg-white text-teal hover:border-teal/50'
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.64 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z" />
          </svg>
          <span className="hidden sm:inline">{copy.nav.settings}</span>
        </Link>}
      </div>
    </header>
  );
}
