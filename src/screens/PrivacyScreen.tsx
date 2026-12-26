import { ResourceNav } from '../components/ResourceNav';
import { Link } from 'react-router-dom';
import { buttonClasses } from '../components/Button';
import { Header } from '../components/Header';
import { HelpNumbers } from '../components/HelpNumbers';
import { copy } from '../content/copy.en';

export function PrivacyScreen() {
  return (
    <>
      <Header backTo="history" />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-3xl flex-1 px-4 pb-10 pt-4 focus:outline-none"
      >
        <ResourceNav />
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
          {copy.privacyPage.eyebrow}
        </p>
        <h1 className="mt-1.5 font-heading text-3xl font-extrabold leading-tight text-teal sm:text-4xl">
          {copy.privacyPage.heading}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-teal">{copy.privacyPage.lead}</p>

        <div className="mt-5 flex flex-col gap-3">
          <section className="rounded-card border border-teal/10 bg-white p-5 shadow-soft">
            <h2 className="font-heading text-lg font-bold text-teal">
              {copy.privacyPage.dataHeading}
            </h2>
            <p className="mt-3">Session history lists recent actions and times. It clears on reload unless you enable browser storage in History. Switch it off there to remove the saved list. Other people using this browser may see saved activity.</p>
            <p className="mt-2 text-sm leading-relaxed text-neutralink">
              {copy.privacyPage.dataBody}
              {' '}If you select Save check-in, this browser also keeps the last 14 dated difficulty ratings per journey. You can clear them in My history.
            </p>
            <p className="mt-3 rounded-2xl bg-cream px-4 py-3 text-sm font-medium text-saved">
              {copy.write.privacy}
            </p>
          </section>

          <section className="rounded-card bg-white p-5 leading-relaxed">
            <h2 className="font-heading text-lg font-bold">Community diary</h2>
            <p>The local review server stores shared text, times and responses separately from your journal. Other participants see the text and counts without your name. The operator can access shared data. The server can receive network details and readers can copy posts.</p>
            <p className="mt-2">A first-party cookie identifies this browser for up to 30 days. Posts and reactions expire with that session. Anyone using this browser can manage them. Losing the cookie loses deletion access.</p>
            <Link className="inline-flex min-h-11 items-center underline" to="/community">Manage shared activity</Link>
          </section>

          <section className="rounded-card border border-teal/10 bg-white p-5 shadow-soft">
            <h2 className="font-heading text-lg font-bold text-teal">
              {copy.privacyPage.deleteHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutralink">
              {copy.privacyPage.deleteBody}
            </p>
            <Link to="/settings" className={buttonClasses('secondary', 'mt-4 w-full')}>
              {copy.privacyPage.openSettings}
            </Link>
          </section>

          <section className="rounded-card border border-teal/10 bg-white p-5 shadow-soft">
            <h2 className="font-heading text-lg font-bold text-teal">
              {copy.privacyPage.limitsHeading}
            </h2>
            <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-neutralink marker:text-accent">
              {copy.privacyPage.limits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-card border border-teal/10 bg-white p-5 shadow-soft">
            <h2 className="font-heading text-lg font-bold text-teal">
              {copy.privacyPage.helpHeading}
            </h2>
            <p className="mt-1.5 text-sm text-neutralink">
              {copy.help.service} · {copy.help.free} · {copy.help.hours}
            </p>
            <HelpNumbers className="mt-3" />
          </section>
        </div>
      </main>
    </>
  );
}
