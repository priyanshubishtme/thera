import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { buttonClasses } from '../components/Button';
import { Header } from '../components/Header';
import { MomentStudy } from '../components/MomentStudy';
import { InvalidPath } from '../components/InvalidPath';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';
import { getEvidence } from '../content/evidence';
import { SceneIllustration } from '../visuals/SceneIllustration';
const examples = {
  stage: { thought: 'My heart is racing. I will forget everything.', response: 'This is energy. I can look at my notes and try my first sentence.', steps: ['Notice the feeling', 'Try a different label', 'Say one sentence'] },
  ask: { thought: 'What if everyone thinks this question is silly?', response: 'I can have that worry and still put my question into words.', steps: ['Notice the worry', 'Make room for it', 'Write the question'] },
  overthinking: { thought: 'I have to replay this until I feel certain.', response: 'I can note this down and choose a time to return to it.', steps: ['Name the loop', 'Choose a later time', 'Return to this moment'] },
};
export function WhyScreen() {
  const { id } = useParams();
  const path = getPath(id);
  const [revealed, setRevealed] = useState(false);
  if (!path) return <InvalidPath />;
  const why = copy.why.byPath[path.id];
  const example = examples[path.id];
  return <div className="flex flex-1 flex-col bg-cream">
    <Header backTo={`/path/${path.id}/practice`} />
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 pb-12 pt-6 focus:outline-none sm:px-6">
      <p className="eyebrow text-accent">{path.title} · The idea behind your exercise</p>
      <h1 className="mt-2 font-display text-5xl text-teal">{copy.why.heading}</h1>
      <p className="mt-4 max-w-2xl leading-relaxed">{copy.why.caution}</p>
      <div className="mt-7 grid items-start gap-6 md:grid-cols-2">
        <section className="overflow-hidden rounded-3xl bg-white shadow-soft">
          <div className="aspect-video overflow-hidden"><SceneIllustration pathId={path.id} sceneIndex={5} motion="still" /></div>
          <div className="p-6"><h2 className="font-heading text-2xl font-bold text-teal">What you practised</h2>
            <p className="mt-3 leading-relaxed">{why.practised}</p>
            <ol className="mt-5 space-y-3" aria-label="How the exercise fits together">{example.steps.map((step, i) => <li key={step} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal text-white" aria-hidden="true">{i + 1}</span>
              <span className="font-bold text-teal">{step}</span>
            </li>)}</ol>
          </div>
        </section>
        <section className="rounded-3xl border border-teal/15 bg-white p-6">
          <p className="eyebrow text-accent">An everyday example</p>
          <h2 className="mt-2 font-heading text-2xl font-bold text-teal">Make room for a next step</h2>
          <blockquote className="mt-5 rounded-2xl bg-cream p-5 font-display text-2xl text-teal">“{example.thought}”</blockquote>
          <button aria-expanded={revealed} aria-controls="example-response" onClick={() => setRevealed(!revealed)}
            className="mt-4 min-h-12 font-bold text-teal underline">{revealed ? 'Hide the alternative response' : 'See a response you could try'}</button>
          <div id="example-response" hidden={!revealed} className="mt-3 rounded-2xl bg-teal p-5 text-white">
            <p className="font-heading text-lg">“{example.response}”</p>
            <p className="mt-3 text-sm">An example, not a rule. Choose words that feel believable to you.</p>
          </div>
          <Link to={`/path/${path.id}/exercise`} className={buttonClasses('secondary', 'mt-5 w-full')}>Try this exercise again</Link>
        </section>
      </div>
      <MomentStudy path={path.id}/>
      <section className="mt-9" aria-labelledby="research-title">
        <h2 id="research-title" className="font-heading text-3xl font-bold text-teal">What research found</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">{why.evidenceIds.map(id => {
          const record = getEvidence(id)!;
          return <article key={id} className="rounded-3xl border border-teal/15 bg-white p-6">
            <p className="text-xs font-bold text-accent">Study record {id}</p>
            <h3 className="mt-2 text-xl font-bold text-teal">{record.activity}</h3>
            <p className="mt-3 leading-relaxed">{record.finding}</p>
            <p className="mt-3 text-sm"><strong>Who was studied: </strong>{record.sample}</p>
            <p className="mt-3 text-sm"><strong>Limits: </strong>{record.limit}</p>
            <Link to={`/sources#${id}`} className="mt-3 inline-flex min-h-11 items-center font-bold text-teal underline">Read source and review status →</Link>
          </article>;
        })}</div>
      </section>
      <section className="mt-6 rounded-3xl border-l-4 border-peach bg-white p-6">
        <h2 className="font-heading text-xl font-bold text-teal">What it does not show</h2>
        <p className="mt-2 max-w-3xl leading-relaxed">{why.limits}</p>
      </section>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link to={`/path/${path.id}/done`} className={buttonClasses('primary')}>{copy.why.next}</Link>
        <Link to={`/path/${path.id}/practice`} className={buttonClasses('secondary')}>{copy.why.backToPractice}</Link>
      </div>
    </main>
  </div>;
}
