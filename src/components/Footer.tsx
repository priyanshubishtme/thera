import { Link } from 'react-router-dom';
import { copy } from '../content/copy.en';

const footerLinks = [
  { to: '/about', label: copy.nav.about },
  { to: '/sources', label: copy.nav.sources },
  { to: '/surveys', label: copy.nav.surveys },
  { to: '/privacy', label: copy.nav.privacy },
  { to: '/settings', label: copy.nav.settings },
];

export function Footer() {
  const showDraftLabel = import.meta.env.MODE !== 'production';

  return (
    <footer className="safe-bottom mt-auto px-4 pb-6 pt-8 text-center text-sm text-neutralink">
      <nav
        aria-label={copy.nav.footerLabel}
        className="flex flex-wrap items-center justify-center gap-x-1"
      >
        {footerLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="inline-flex min-h-[44px] items-center rounded-full px-3 underline-offset-4 hover:underline"
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <p className="mt-1">{copy.footer.note}</p>
      {showDraftLabel && (
        <p className="mt-3 inline-flex items-center rounded-full border border-accent/20 bg-white px-3 py-1 text-xs font-medium text-accent">
          {copy.app.draftLabel}
        </p>
      )}
    </footer>
  );
}
