import { useState } from 'react';
import { Chart } from '../components/Chart';
import { EditorialHeader } from '../components/EditorialHeader';
import { Header } from '../components/Header';
import { ResourceNav } from '../components/ResourceNav';
import { copy } from '../content/copy.en';
import { SURVEYS } from '../content/surveys';
export function SurveysScreen() {
  const [country, setCountry] = useState('All locations');
  const shown = SURVEYS.filter(survey => country === 'All locations' || survey.country === country);
  return <>
    <Header backTo="history" />
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-5 focus:outline-none sm:px-6">
      <ResourceNav />
      <EditorialHeader eyebrow="People behind the numbers" title={copy.surveysPage.heading}
        lead="Explore student experiences and adult mental health across countries. Each chart keeps its own source, year and population." />
      <div className="mt-5 grid gap-4 rounded-3xl border border-teal/15 bg-white p-5 md:grid-cols-2">
        <div><h2 className="font-bold text-teal">Read the context, then the number</h2>
          <p className="mt-2 text-sm leading-relaxed">Each chart shows one study on its own. We never combine or average different surveys. Different questions, populations and dates make these unsuitable for ranking countries.</p></div>
        <div><h2 className="font-bold text-teal">What these charts cannot tell us</h2>
          <p className="mt-2 text-sm leading-relaxed">Screening results are not diagnoses. There are no verified estimates here for Thera users, every Indian state or how many people benefit from this app. Missing data stays missing.</p></div>
      </div>
      <label className="mt-6 flex flex-wrap items-center gap-3 font-bold text-teal">Filter by location
        <select value={country} onChange={event => setCountry(event.target.value)} className="min-h-12 max-w-full rounded-xl border border-teal/25 bg-white px-4">
          {['All locations', ...new Set(SURVEYS.map(survey => survey.country))].map(item => <option key={item}>{item}</option>)}
        </select>
      </label>
      <p role="status" className="mt-3 text-sm text-neutralink">{shown.length} charts shown</p>
      <div className="mt-5 grid items-start gap-6 lg:grid-cols-2">
        {shown.map(survey => <section key={survey.id} id={survey.id} aria-labelledby={`${survey.id}-title`}
          className="min-w-0 scroll-mt-24 rounded-3xl border border-teal/15 bg-white p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">{survey.kind} · {survey.country}</p>
          <h2 id={`${survey.id}-title`} className="mt-2 font-heading text-2xl font-bold text-teal">{survey.title}</h2>
          <p className="mb-4 mt-2 text-sm text-neutralink">{survey.year}</p>
          <Chart title={survey.title} bars={survey.bars} suffix="%" />
          <dl className="mt-4 space-y-3 border-t border-teal/15 pt-4 text-sm">
            <div><dt className="font-bold text-teal">Who</dt><dd>{survey.who}</dd></div>
            <div><dt className="font-bold text-teal">Sample</dt><dd>{survey.sampleSize}</dd></div>
          </dl>
          <p className="mt-4 rounded-2xl bg-cream p-4 text-sm leading-relaxed">{survey.note}</p>
          {survey.detail && <details className="mt-3 text-sm"><summary className="min-h-11 cursor-pointer py-3 font-bold text-teal">Coverage and method</summary><p className="pb-3 leading-relaxed">{survey.detail}</p></details>}
          <a href={survey.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-teal underline underline-offset-4">
            {survey.sourceTitle} <span aria-hidden="true">↗</span><span className="sr-only"> (Opens in a new tab)</span>
          </a>
        </section>)}
      </div>
    </main>
  </>;
}
