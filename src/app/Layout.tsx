import { useLayoutEffect, useState } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { copy } from '../content/copy.en';
import type { Visits } from './visit';


export function Layout() {
  const { pathname, hash, key } = useLocation();
  const action = useNavigationType();
  const [offsets] = useState(() => new Map<string, number>());
  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => { window.history.scrollRestoration = previous; };
  }, []);
  useLayoutEffect(() => {
    const remember = () => offsets.set(key, document.documentElement.scrollTop);
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [offsets, key]);
  const [visits] = useState<Visits>(() => new Map());
  useLayoutEffect(() => {
    const mainTitle = document.querySelector('h1')?.textContent;
    document.title = mainTitle ? `${mainTitle} · ${copy.app.name}` : copy.app.name;
    const target = hash && document.getElementById(hash.slice(1));
    const saved = action === 'POP' ? offsets.get(key) : undefined;
    if (target && saved === undefined) {
      target.scrollIntoView?.({ block: 'start', behavior: 'instant' });
      target.focus({ preventScroll: true });
      return;
    }
    document.documentElement.scrollTop = saved ?? 0;
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, hash, key, offsets, action]);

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
      <Footer />
    </div>
  );
}
