import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { copy } from '../content/copy.en';
import { buttonClasses } from './Button';
import { HelpNumbers } from './HelpNumbers';

interface HelpContextValue {
  openHelp: () => void;
  closeHelp: () => void;
  isHelpOpen: boolean;
}

const HelpContext = createContext<HelpContextValue | null>(null);

export function HelpProvider({ children }: { children: ReactNode }) {
  const [isHelpOpen, setOpen] = useState(false);
  const openHelp = useCallback(() => setOpen(true), []);
  const closeHelp = useCallback(() => setOpen(false), []);

  return (
    <HelpContext.Provider value={{ openHelp, closeHelp, isHelpOpen }}>
      {children}
      <HelpSheet open={isHelpOpen} onClose={closeHelp} />
    </HelpContext.Provider>
  );
}

export function useHelp(): HelpContextValue {
  const context = useContext(HelpContext);
  if (!context) throw new Error('useHelp must be used inside HelpProvider');
  return context;
}

function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first || !panel.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-night/60 p-3 sm:items-center sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="safe-bottom max-h-[90dvh] w-full max-w-[440px] overflow-y-auto rounded-card-lg bg-cream p-6 shadow-card sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-2xl font-extrabold leading-tight text-teal">
            {copy.help.title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={copy.help.close}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-teal shadow-sm hover:bg-white/80"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-neutralink">{copy.help.lead}</p>

        <div className="mt-5 rounded-card bg-white p-5 shadow-soft">
          <p className="font-heading text-lg font-bold text-teal">{copy.help.service}</p>
          <p className="mt-1 text-sm text-neutralink">
            {copy.help.free} · {copy.help.hours}
          </p>
          <HelpNumbers className="mt-4" />
        </div>

        <button type="button" onClick={onClose} className={buttonClasses('secondary', 'mt-5 w-full')}>
          {copy.nav.close}
        </button>
      </div>
    </div>
  );
}
