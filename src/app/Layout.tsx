import { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { copy } from '../content/copy.en';

const DARK_SCREEN = /^\/path\/[^/]+\/(story|why)$/;

export function Layout() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    if (hash) return;
    document.documentElement.scrollTop = 0;
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, hash]);
  const hideFooter = DARK_SCREEN.test(pathname);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-cream text-teal">
      <a href="#main" className="skip-link">
        {copy.nav.skipToContent}
      </a>
      <div key={pathname} className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </div>
      {!hideFooter && <Footer />}
    </div>
  );
}
