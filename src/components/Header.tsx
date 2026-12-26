import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { copy } from '../content/copy.en';
import { HelpButton } from './HelpButton';
import { getPath } from '../content/paths';
import { useCurrentJourney } from '../app/visit';
import { JourneyNav } from './JourneyNav';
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

  const path = getPath(useParams().id);
  const inJourney = path && location.pathname.split('/')[3];
  useCurrentJourney();

  const goBack = () => {
    const index = window.history.state?.idx;
    const canPop = typeof index === 'number' ? index > 0 :
      location.key !== 'default' && !location.state?.directEntry;
    if (canPop) navigate(-1);
    else navigate(backTo === 'history' ? '/' : backTo ?? '/', { replace: true, state: { directEntry: true } });
  };

  return (
    <header className={`sticky top-0 z-30 border-b ${onDark ? 'border-white/10 bg-night/95' : 'border-teal/10 bg-cream/95'} backdrop-blur-xl`}>
      <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-1 px-3 py-1 sm:px-6">
      <div className="flex min-w-0 items-center gap-1 sm:gap-4">
      {backTo ? (
        <button
          type="button"
          onClick={goBack}
          aria-label={copy.nav.back}
          className={`inline-flex min-h-[44px] min-w-9 shrink-0 items-center justify-center gap-1.5 rounded-full sm:px-2 text-sm font-bold ${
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
          <span className={inJourney ? 'sr-only sm:not-sr-only' : ''}>{copy.nav.back}</span>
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

      {path && inJourney && (
        <Link to={`/path/${path.id}`} aria-label={copy.steps.overview}
          className="flex min-h-11 min-w-0 items-center gap-1 text-sm font-bold hover:underline sm:border-l sm:border-current/20 sm:pl-5 sm:text-base">
          <span className="hidden md:inline">{path.title} ·</span>
          <span>{copy.nav.overview}</span>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6L8 10L12 6"/></svg>
        </Link>
      )}
      </div>
      {!backTo && (
        <nav aria-label={copy.home.explore} className="hidden items-center gap-4 text-sm font-bold md:flex">
          <Link className="py-3 hover:underline" to="#paths" replace>{copy.home.journeys}</Link>
          <Link className="py-3 hover:underline" to="#guide" replace>{copy.home.guide}</Link>
          <Link className="py-3 hover:underline" to="/lessons">Lessons</Link>
          <Link className="py-3 hover:underline" to="/history">History</Link>
          <Link className="py-3 hover:underline" to="/about">{copy.nav.about}</Link>
        </nav>
      )}
      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        {!backTo && <details className="md:hidden"
          onKeyDown={event => {
            if (event.key !== 'Escape' || !event.currentTarget.open) return;
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus();
          }}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}>
          <summary aria-label="Menu" className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-full text-sm font-bold">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6H20M4 12H20M4 18H20" /></svg>
          </summary>
          <nav onClick={event => { const details = event.currentTarget.closest('details'); if (details) details.open = false; }} aria-label="Mobile navigation" className="absolute right-3 top-full z-40 flex w-56 max-w-[calc(100vw-1.5rem)] flex-col rounded-2xl border border-teal/20 bg-cream p-3 shadow-card">
            <Link className="min-h-12 px-3 py-3 font-bold" to="/#paths">Journeys</Link>
            <Link className="min-h-12 px-3 py-3 font-bold" to="/#guide">How it works</Link>
            <Link className="min-h-12 px-3 py-3 font-bold" to="/lessons">Lessons</Link>
            <Link className="min-h-12 px-3 py-3 font-bold" to="/history">History</Link>
            <Link className="min-h-12 px-3 py-3 font-bold" to="/about">About and research</Link>
          </nav>
        </details>}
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
      </div>
      {path && inJourney && <JourneyNav id={path.id} dark={onDark} />}
    </header>
  );
}
