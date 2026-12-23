import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { buttonClasses } from '../components/Button';
import { HelpButton } from '../components/HelpButton';
import { HelpNumbers } from '../components/HelpNumbers';
import { Logo } from '../components/Logo';
import { copy } from '../content/copy.en';
import { hasAgeConfirmed, isStorageAvailable, setAgeConfirmed } from '../lib/storage';
import { DawnHero } from '../visuals/DawnHero';

type GateState = 'ask' | 'under' | 'ok';

/**
 * First-visit age gate. "I am 18 or older" stores the choice on this device.
 * "I am under 18" shows a kind message and the help numbers, and stores nothing.
 */
export function AgeGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GateState>(() => (hasAgeConfirmed() ? 'ok' : 'ask'));
  const [storageOk] = useState<boolean>(() => isStorageAvailable());
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state === 'under') headingRef.current?.focus();
  }, [state]);

  if (state === 'ok') return <>{children}</>;

  const acceptAge = () => {
    setAgeConfirmed();
    setState('ok');
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-cream text-teal">
      <a href="#main" className="skip-link">
        {copy.nav.skipToContent}
      </a>
      <header className="safe-top mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pb-2">
        <Logo />
        <HelpButton />
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="relative isolate flex flex-1 items-center justify-center overflow-hidden px-4 py-8 focus:outline-none"
      >
        <DawnHero still />
        <div className="relative mx-auto w-full max-w-6xl sm:px-6">
        <div className="w-full max-w-column rounded-card-lg bg-white/95 p-6 shadow-card sm:p-8">
          {state === 'ask' ? (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
                {copy.app.name}
              </p>
              <h1 className="mt-2 font-display text-5xl leading-tight">{copy.ageGate.title}</h1>
              <p className="mt-3 text-base leading-relaxed text-neutralink">
                {copy.ageGate.intro}
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <button type="button" onClick={acceptAge} className={buttonClasses('primary', 'w-full')}>
                  {copy.ageGate.older}
                </button>
                <button
                  type="button"
                  onClick={() => setState('under')}
                  className={buttonClasses('secondary', 'w-full')}
                >
                  {copy.ageGate.under}
                </button>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-neutralink">
                {storageOk ? copy.ageGate.savedNote : copy.ageGate.blockedNote}
              </p>
              <p className="mt-4 border-t border-teal/10 pt-4 text-sm leading-relaxed text-neutralink">
                {copy.app.disclaimer}
              </p>
            </>
          ) : (
            <>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="text-3xl font-extrabold leading-tight focus:outline-none"
              >
                {copy.ageGate.underTitle}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-neutralink">
                {copy.ageGate.underBody}
              </p>

              <div className="mt-5 rounded-card bg-cream p-4">
                <p className="font-heading text-base font-bold text-teal">
                  {copy.help.service}{' '}
                  <span className="font-body text-sm font-normal text-neutralink">
                    · {copy.help.free} · {copy.help.hours}
                  </span>
                </p>
                <HelpNumbers className="mt-3" />
              </div>

              <button
                type="button"
                onClick={() => setState('ask')}
                className={buttonClasses('secondary', 'mt-5 w-full')}
              >
                {copy.ageGate.underBack}
              </button>
            </>
          )}
        </div>
        </div>
      </main>
    </div>
  );
}
