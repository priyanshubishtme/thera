import { record } from '../app/activity';
import { useState, useEffect } from 'react';
import { clearVisitData, useVisits } from '../app/visit';
import { Link, useParams } from 'react-router-dom';
import { Button, buttonClasses } from '../components/Button';
import { EditorialHeader } from '../components/EditorialHeader';
import { Header } from '../components/Header';
import { InvalidPath } from '../components/InvalidPath';
import { RatingScale } from '../components/RatingScale';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';
import { practiceFor } from '../content/practiceModes';
import { loadWriting } from '../lib/progress';
import { LADDERS } from '../content/ladders';
import { loadRating, saveRatingAfter } from '../lib/progress';
import { removeAllMtData } from '../lib/storage';
import type { Rating } from '../lib/progress';
import { SaveCheckIn } from './HistoryScreen';

export function DoneScreen() {
  const visits = useVisits();
  const { id } = useParams();
  const path = getPath(id);
  useEffect(()=>{if(path) record(visits,'done',path.id);},[path,visits]);
  const [rating, setRating] = useState<Rating>(() => (path ? loadRating(path.id) : {}));
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteState, setDeleteState] = useState<'idle' | 'done' | 'failed'>('idle');

  if (!path) return <InvalidPath />;

  const visit = visits.get(path.id);
  const note = loadWriting(path.id);
  const before = rating.before;
  const plan = LADDERS[path.id].steps.find((step) => step.id === visits.get(path.id)?.plannedStep);
  const after = rating.after;
  const beforeText = before === undefined ? copy.done.notRated : String(before);
  const afterText = after === undefined ? copy.done.notRated : String(after);
  const summary = copy.done.summaryBeforeNow
    .replace('{before}', beforeText)
    .replace('{after}', afterText);

  const handleAfter = (value: number) => {
    setRating((current) => ({ ...current, after: value }));
    saveRatingAfter(path.id, value);
  };

  const confirmDelete = () => {
    clearVisitData(visits);
    const ok = removeAllMtData();
    setConfirmingDelete(false);
    if (ok) {
      setRating({});
      setDeleteState('done');
    } else {
      setDeleteState('failed');
    }
  };

  return (
    <>
      <Header backTo={`/path/${path.id}/why`} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-2xl flex-1 px-4 pb-10 pt-4 focus:outline-none"
      >
        <EditorialHeader
          eyebrow={copy.done.eyebrow.replace('{path}', path.title)}
          title={copy.done.heading}
          lead={copy.done.body}
        />

        <section className="mt-5 rounded-3xl bg-white p-5 shadow-soft">
          <h2 className="font-heading text-xl font-bold">{practiceFor(path.id, visit?.mode ?? 'full').title}</h2>
          <p className="mt-2">{visit?.steps?.length ?? 0} of {practiceFor(path.id, visit?.mode ?? 'full').steps.length} exercise steps tried</p>
          {visit?.steps?.map(step => <p className="mt-2 text-sm" key={step}>✓ {step}</p>)}
          {note && <details><summary className="cursor-pointer py-3 font-bold">Read my private note</summary>
            <p className="whitespace-pre-wrap break-words">{note}</p>
          </details>}
          <div className="mt-2 flex flex-wrap gap-x-6 font-bold underline">
            <Link className="py-3" to={'/path/'+path.id+'/exercise'}>Revisit exercise</Link>
            <Link className="py-3" to={'/path/'+path.id+'/why'}>Explore the evidence</Link>
          </div>
        </section>
        {plan && (
          <section className="mt-5 rounded-card bg-teal p-6 text-white" aria-labelledby="next-step">
            <p className="text-sm font-bold text-peach">{copy.practice.selected}</p>
            <h2 id="next-step" className="mt-1 text-2xl font-bold">{plan.title}</h2>
            <p className="mt-2 leading-relaxed">{plan.detail}</p>
          </section>
        )}
        <section className="mt-6" aria-labelledby="after-heading">
          <h2 id="after-heading" className="mb-3 text-lg font-bold text-teal">
            {copy.done.afterHeading}
          </h2>
          <RatingScale
            label={copy.done.ratingLabel}
            hint={copy.done.ratingHint}
            value={after ?? null}
            onChange={handleAfter}
          />
        </section>

        <div className="mt-4 rounded-card border border-teal/10 bg-white p-5 shadow-soft">
          <p className="font-heading text-xl font-bold text-teal" role="status" aria-live="polite">
            {summary}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-neutralink">{copy.done.summaryNote}</p>
          <SaveCheckIn path={path.id} score={after} />
        </div>

        <section className="mt-6" aria-labelledby="next-heading">
          <h2 id="next-heading" className="mb-3 text-lg font-bold text-teal">
            {copy.done.nextHeading}
          </h2>
          <div className="flex flex-col gap-3">
            <Link to={`/path/${path.id}/practice`} className={buttonClasses('primary', 'w-full')}>
              {copy.done.tryLadder}
            </Link>
            <Link to="/#paths" className={buttonClasses('secondary', 'w-full')}>
              {copy.done.anotherPath}
            </Link>
          </div>
        </section>

        <div className="mt-6 border-t border-teal/10 pt-4">
          {deleteState === 'done' && (
            <p role="status" className="mb-3 rounded-2xl bg-white px-4 py-3 text-sm font-medium text-saved">
              {copy.done.deleted}
            </p>
          )}
          {deleteState === 'failed' && (
            <p role="status" className="mb-3 rounded-2xl bg-white px-4 py-3 text-sm font-medium text-coral">
              {copy.done.deleteFailed}
            </p>
          )}

          {!confirmingDelete ? (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-coral underline underline-offset-4"
            >
              {copy.done.deleteData}
            </button>
          ) : (
            <div
              role="group"
              aria-label={copy.done.deleteConfirmTitle}
              className="rounded-card border border-coral/30 bg-white p-4 shadow-soft"
            >
              <p className="font-heading text-lg font-bold text-teal">
                {copy.done.deleteConfirmTitle}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-neutralink">
                {copy.done.deleteConfirmBody}
              </p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Button variant="danger" onClick={confirmDelete} className="sm:flex-1">
                  {copy.done.deleteConfirmYes}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setConfirmingDelete(false)}
                  className="sm:flex-1"
                >
                  {copy.done.deleteConfirmNo}
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
