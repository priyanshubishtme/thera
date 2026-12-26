import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { FilmFrame } from '../visuals/StoryFilm';
import { Button, buttonClasses } from '../components/Button';
import { Header } from '../components/Header';
import { InvalidPath } from '../components/InvalidPath';
import { EvidenceLink } from '../components/EvidenceLink';
import { WRITING_EVIDENCE } from '../content/exercises';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';
import { WRITING_MAX, clearWriting, loadWriting, saveWriting } from '../lib/progress';
import { isStorageAvailable } from '../lib/storage';

type SaveState = 'idle' | 'saving' | 'saved' | 'error' | 'clearFailed';

export function WriteScreen() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const path = getPath(id);
  const [text, setText] = useState(() => (path ? loadWriting(path.id) : ''));
  const [status, setStatus] = useState<SaveState>(() => (text ? 'saved' : 'idle'));
  const [temporary, setTemporary] = useState(false);
  const [draft, setDraft] = useState('');
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [storageOk] = useState<boolean>(() => isStorageAvailable());
  const timerRef = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  if (!path) return <InvalidPath />;

  const starters = {
    stage: ['When I stood up, I noticed ', 'The line I wanted to say was ', 'My first word could be '],
    ask: ['I lost the thread when ', 'I was afraid someone might ', 'Could you show me '],
    overthinking: ['The moment I keep replaying is ', 'What I know for sure is ', 'One thing that can wait is '],
  }[path.id];
  const prompt = copy.write.prompts[path.id];

  const handleChange = (value: string) => {
    const next = value.slice(0, WRITING_MAX);
    if (temporary) { setDraft(next); return; }
    setText(next);
    if (!storageOk) {
      setStatus('error');
      return;
    }
    const ok = saveWriting(path.id, next);
    setStatus(ok ? 'saving' : 'error');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatus(ok ? 'saved' : 'error'), 400);
  };

  const confirmClear = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    const removed = clearWriting(path.id);
    if (removed || !storageOk) setText('');
    setStatus(removed ? 'idle' : 'clearFailed');
    setConfirmingClear(false);
    textareaRef.current?.focus();
  };

  const statusLabel =
    status === 'clearFailed' ? copy.write.clearFailed : status === 'saved'
      ? copy.write.saved
      : status === 'saving'
        ? copy.write.saving
        : status === 'error'
          ? storageOk
            ? copy.write.saveFailed
            : ''
          : '';

  return (
    <>
      <Header backTo={`/path/${path.id}/story`} />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl flex-1 px-4 pb-10 pt-3 focus:outline-none"
      >
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-accent">
          {path.title}
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold leading-tight">{copy.write.heading}</h1>

        {!storageOk && (
          <p
            role="alert"
            className="mt-4 rounded-2xl border border-accent/25 bg-white px-4 py-3 text-sm font-medium leading-relaxed text-accent"
          >
            {copy.write.storageUnavailable}
          </p>
        )}

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1fr_1.7fr]">
          <aside className="overflow-hidden rounded-3xl bg-white shadow-soft">
            <div className="hidden aspect-video lg:block"><FilmFrame path={path.id} beat={5} t={.8}/></div>
            <div className="p-5">
              <h2 className="font-heading text-xl font-bold">Start with one moment</h2>
              <p id="writing-guide" className="mt-1 text-sm">Describe one moment. Choose a sentence starter or write in your own words. Leave out names and identifying details.</p>
              {starters.map(line=><button key={line}
                className="mt-2 block min-h-11 w-full rounded-xl bg-cream px-3 py-2 text-left text-sm font-bold hover:underline"
                disabled={(temporary?draft:text).length + line.length + 1 > WRITING_MAX}
                onClick={()=>{
                  const current = temporary ? draft : text;
                  handleChange(current + (current ? '\n':'') + line);
                  textareaRef.current?.focus();
                }}>+ {line}…</button>)}
              <details className="mt-2"><summary className="min-h-11 cursor-pointer py-3 font-bold">See a writing example</summary>
                <p className="italic">{copy.story.endings[path.id].example}</p>
              </details>
            </div>
          </aside>
          <div className="min-w-0">
          <div className="rounded-card-lg border border-teal/10 bg-white p-5 shadow-soft">
            <p className="mb-3 text-sm font-bold text-accent">{temporary?'Temporary draft':storageOk?'Auto-saved on this browser · Anyone using it can read this note.':'Saving unavailable'}</p>
          <div className="flex items-start justify-between gap-3">
            <label
              htmlFor="private-writing"
              className="block font-heading text-xl font-bold leading-snug text-teal"
            >
              {prompt}
            </label>
          </div>

          <button className="min-h-11 font-bold underline" onClick={() => {
            setTemporary(!temporary);
            setConfirmingClear(false);
            textareaRef.current?.focus();
          }}>{temporary ? 'Return to saved note' : 'Write without saving'}</button>
          <textarea
            ref={textareaRef}
            id="private-writing"
            autoComplete="off" spellCheck={false} value={temporary ? draft : text}
            maxLength={WRITING_MAX}
            rows={9}
            onChange={(event) => handleChange(event.target.value)}
            placeholder={copy.write.placeholder}
            aria-describedby="writing-guide writing-privacy writing-counter"
            className="mt-4 w-full resize-y rounded-2xl border border-teal/20 bg-cream p-4 text-lg leading-8 text-teal placeholder:text-neutralink/70 focus:border-teal"
          />

          <div className="mt-2 flex items-center justify-between gap-3 text-sm">
            <p id="writing-privacy" className="font-medium text-saved">
              {temporary ? 'Temporary draft. Leaving this page discards it. Your saved note stays separate.' : storageOk && copy.write.privacy}
            </p>
            <p id="writing-counter" className="shrink-0 tabular-nums text-neutralink">
              {copy.write.counter
                .replace('{count}', String(temporary ? draft.length : text.length))
                .replace('{max}', String(WRITING_MAX))}
            </p>
          </div>

          <p className="mt-2 min-h-[20px] text-sm" aria-live="polite">
            {!temporary && statusLabel && (
              <span className={status === 'error' || status === 'clearFailed' ? 'font-medium text-coral' : 'font-medium text-saved'}>
                {statusLabel}
              </span>
            )}
          </p>

          <p className="mt-1 text-sm text-neutralink">
            <a href="tel:14416" className="underline underline-offset-4 hover:text-teal">
              {copy.write.helpline}
            </a>
          </p>
        </div>

        <EvidenceLink evidenceIds={WRITING_EVIDENCE} className="mt-3" />
        {temporary ? <button className="min-h-11 underline" onClick={() => setDraft('')}>Clear temporary draft</button> : !confirmingClear ? (
          <button
            type="button"
            onClick={() => setConfirmingClear(true)}
            className="mt-4 inline-flex min-h-[44px] items-center text-sm font-medium text-teal underline underline-offset-4 hover:text-teal-deep"
          >
            {copy.write.clear}
          </button>
        ) : (
          <div
            role="group"
            aria-label={copy.write.clearConfirmTitle}
            className="mt-4 rounded-card border border-coral/30 bg-white p-4 shadow-soft"
          >
            <p className="font-heading text-lg font-bold text-teal">{copy.write.clearConfirmTitle}</p>
            <p className="mt-1 text-sm leading-relaxed text-neutralink">{copy.write.clearConfirmBody}</p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Button variant="danger" onClick={confirmClear} className="sm:flex-1">
                {copy.write.clearConfirmYes}
              </Button>
              <Button
                variant="secondary"
                onClick={() => setConfirmingClear(false)}
                className="sm:flex-1"
              >
                {copy.write.clearConfirmNo}
              </Button>
            </div>
          </div>
        )}

        {state?.fromExercise ? (
          <Button className="mt-6 w-full" onClick={() => navigate(-1)}>
            {copy.write.returnToExercise}
          </Button>
        ) : (
          <div className="mt-6 flex flex-col gap-3">
            <Link to={`/path/${path.id}/exercise`} className={buttonClasses('primary', 'w-full')}>
              {copy.write.done}
            </Link>
            <p className="text-center text-sm text-neutralink">Writing is optional. Continue whenever you are ready.</p>
          </div>
        )}
          </div>
        </div>
      </main>
    </>
  );
}
