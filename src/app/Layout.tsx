import { Outlet } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { copy } from '../content/copy.en';

export function Layout() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-cream text-teal">
      <a href="#main" className="skip-link">
        {copy.nav.skipToContent}
      </a>
      <Outlet />
      <Footer />
    </div>
  );
}
