import { useLayoutEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { copy } from '../content/copy.en';
import type { Visits } from './visit';

const DARK_SCREEN = /^\/path\/[^/]+\/(story|why)$/;

export function Layout() {
  const { pathname, hash } = useLocation();
  const [visits] = useState<Visits>(() => new Map());
  useLayoutEffect(() => {
    const mainTitle = document.querySelector('h1')?.textContent;
    document.title = mainTitle ? `${mainTitle} · ${copy.app.name}` : copy.app.name;
    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView?.({ block: 'start', behavior: 'instant' });
      target.focus({ preventScroll: true });
      return;
    }
    document.documentElement.scrollTop = 0;
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, hash]);
  const hideFooter = DARK_SCREEN.test(pathname);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-cream text-teal">
      <a href="#main" className="skip-link" onClick={(event) => {
        event.preventDefault();
        document.getElementById('main')?.focus();
      }}>
        {copy.nav.skipToContent}
      </a>
      <div key={pathname} className="flex min-w-0 flex-1 flex-col">
        <Outlet context={visits} />
      </div>
      {!hideFooter && <Footer />}
    </div>
  );
}
