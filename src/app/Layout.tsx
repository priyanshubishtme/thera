import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { copy } from '../content/copy.en';

const DARK_SCREEN = /^\/path\/[^/]+\/(story|why)$/;

export function Layout() {
  const { pathname } = useLocation();
  const hideFooter = DARK_SCREEN.test(pathname);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-cream text-teal">
      <a href="#main" className="skip-link">
        {copy.nav.skipToContent}
      </a>
      <Outlet />
      {!hideFooter && <Footer />}
    </div>
  );
}
