import { Link } from 'react-router-dom';
import { buttonClasses } from '../components/Button';
import { Header } from '../components/Header';
import { copy } from '../content/copy.en';

const sections = [
  { key: 'what', heading: copy.aboutPage.whatHeading, body: copy.aboutPage.whatBody },
  { key: 'not', heading: copy.aboutPage.notHeading, body: copy.aboutPage.notBody },
  { key: 'evidence', heading: copy.aboutPage.evidenceHeading, body: copy.aboutPage.evidenceBody },
  { key: 'privacy', heading: copy.aboutPage.privacyHeading, body: copy.aboutPage.privacyBody },
];

export function AboutScreen() {
  return (
    <>
      <Header backTo="history" />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-column flex-1 px-4 pb-10 pt-4 focus:outline-none"
      >
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">About</p>
        <h1 className="mt-1.5 font-display text-4xl leading-tight text-teal sm:text-5xl">
          {copy.aboutPage.heading}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-teal">{copy.aboutPage.lead}</p>

        <p className="mt-5 rounded-card border border-accent/25 bg-white px-5 py-4 text-sm font-medium leading-relaxed text-accent shadow-soft">
          {copy.app.disclaimer}
        </p>

        <div className="mt-5 flex flex-col gap-3">
          {sections.map((section) => (
            <section
              key={section.key}
              className="rounded-card border border-teal/10 bg-white p-5 shadow-soft"
            >
              <h2 className="font-heading text-lg font-bold text-teal">{section.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutralink">{section.body}</p>
            </section>
          ))}
        </div>

        <section className="mt-6" aria-labelledby="about-links-heading">
          <h2 id="about-links-heading" className="mb-2 text-lg font-bold text-teal">
            {copy.aboutPage.linksHeading}
          </h2>
          <ul className="flex flex-col gap-2">
            {[
              { to: '/sources', label: copy.aboutPage.sourcesLink },
              { to: '/surveys', label: copy.aboutPage.surveysLink },
              { to: '/privacy', label: copy.aboutPage.privacyLink },
            ].map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={buttonClasses('secondary', 'w-full')}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
