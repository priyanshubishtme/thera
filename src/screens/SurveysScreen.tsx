import { Chart } from '../components/Chart';
import { Header } from '../components/Header';
import { copy } from '../content/copy.en';
import { SURVEYS, TEXT_STATS } from '../content/surveys';

export function SurveysScreen() {
  return (
    <>
      <Header backTo="history" />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-3xl flex-1 px-4 pb-12 pt-4 focus:outline-none"
      >
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
          {copy.surveysPage.eyebrow}
        </p>
        <h1 className="mt-1.5 font-display text-4xl leading-tight text-teal sm:text-5xl">
          {copy.surveysPage.heading}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutralink">
          {copy.surveysPage.lead}
        </p>

        <div className="mt-6 flex flex-col gap-5">
          {SURVEYS.map((survey) => (
            <section
              key={survey.id}
              id={survey.id}
              aria-labelledby={`${survey.id}-title`}
              className="rounded-card-lg border border-teal/10 bg-white p-5 shadow-soft sm:p-6"
            >
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
                {survey.note.includes('%') || survey.bars.some((bar) => bar.value % 1 !== 0)
                  ? copy.surveysPage.percentLabel
                  : copy.surveysPage.surveyLabel}
              </p>
              <h2
                id={`${survey.id}-title`}
                className="mt-1.5 font-heading text-xl font-bold leading-snug text-teal"
              >
                {survey.title}
              </h2>

              <div className="mt-4">
                <Chart title={survey.title} bars={survey.bars} suffix="%" />
              </div>

              <dl className="mt-4 grid gap-x-4 gap-y-2 border-t border-teal/10 pt-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-bold text-teal">{copy.surveysPage.whoLabel}</dt>
                  <dd className="text-neutralink">{survey.who}</dd>
                </div>
                <div>
                  <dt className="font-bold text-teal">{copy.surveysPage.yearLabel}</dt>
                  <dd className="text-neutralink">{survey.year}</dd>
                </div>
                <div>
                  <dt className="font-bold text-teal">{copy.surveysPage.sampleLabel}</dt>
                  <dd className="text-neutralink">{survey.sampleSize}</dd>
                </div>
                <div>
                  <dt className="font-bold text-teal">{copy.surveysPage.sourceLabel}</dt>
                  <dd>
                    <a
                      href={survey.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-teal underline underline-offset-4 hover:text-teal-deep"
                    >
                      {survey.sourceTitle}
                      <span aria-hidden="true">↗</span>
                      <span className="sr-only"> ({copy.sourcesPage.opensNewTab})</span>
                    </a>
                  </dd>
                </div>
              </dl>

              <p className="mt-2 rounded-2xl bg-cream px-4 py-3 text-sm leading-relaxed text-neutralink">
                {survey.note}
              </p>
              <p className="mt-2 text-xs text-neutralink">{copy.surveysPage.valuesNote}</p>
            </section>
          ))}
        </div>

        <section className="mt-10" aria-labelledby="text-stats-heading">
          <h2 id="text-stats-heading" className="font-heading text-2xl font-bold text-teal">
            {copy.surveysPage.statHeading}
          </h2>
          <p className="mt-1 text-sm text-neutralink">{copy.surveysPage.statLead}</p>
          <div className="mt-4 flex flex-col gap-4">
            {TEXT_STATS.map((stat) => (
              <article
                key={stat.id}
                id={stat.id}
                className="rounded-card-lg border border-teal/10 bg-white p-5 shadow-soft sm:p-6"
              >
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
                  {copy.surveysPage.statLabel}
                </p>
                <p className="mt-2 font-heading text-xl font-bold leading-snug text-teal">
                  {stat.text}
                </p>
                <p className="mt-3 text-sm text-neutralink">
                  {stat.who} · {stat.year}
                </p>
                <a
                  href={stat.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-teal underline underline-offset-4 hover:text-teal-deep"
                >
                  {stat.sourceTitle}
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only"> ({copy.sourcesPage.opensNewTab})</span>
                </a>
                <p className="rounded-2xl bg-cream px-4 py-3 text-sm leading-relaxed text-neutralink">
                  {stat.note}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
