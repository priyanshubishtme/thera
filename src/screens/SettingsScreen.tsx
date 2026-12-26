import { Link } from 'react-router-dom';
import { useState } from 'react';
import { clearVisitData, useVisits } from '../app/visit';
import { Button } from '../components/Button';
import { Header } from '../components/Header';
import { copy } from '../content/copy.en';
import { saveSettings, loadSettings } from '../lib/settings';
import type { Settings } from '../lib/settings';
import { isStorageAvailable, removeAllMtData } from '../lib/storage';

const OPTIONS: Array<{ key: keyof Settings; title: string; body: string }> = [
  { key: 'sound', title: copy.settingsPage.soundTitle, body: copy.settingsPage.soundBody },
  { key: 'captions', title: copy.settingsPage.captionsTitle, body: copy.settingsPage.captionsBody },
  {
    key: 'reduceMotion',
    title: copy.settingsPage.motionTitle,
    body: copy.settingsPage.motionBody,
  },
];

export function SettingsScreen() {
  const visits = useVisits();
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [storageOk] = useState<boolean>(() => isStorageAvailable());
  const [confirming, setConfirming] = useState(false);
  const [deleteState, setDeleteState] = useState<'idle' | 'done' | 'failed'>('idle');

  const toggle = (key: keyof Settings, checked: boolean) => {
    const next = { ...settings, [key]: checked };
    setSettings(next);
    saveSettings(next);
    setDeleteState('idle');
  };

  const confirmDelete = () => {
    clearVisitData(visits);
    const ok = removeAllMtData();
    setConfirming(false);
    if (ok) {
      setSettings(loadSettings());
      setDeleteState('done');
    } else {
      setDeleteState('failed');
    }
  };

  return (
    <>
      <Header backTo="history" />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-column flex-1 px-4 pb-10 pt-4 focus:outline-none"
      >
        <h1 className="text-3xl font-extrabold leading-tight">{copy.settingsPage.heading}</h1>
        <p className="mt-2 text-base leading-relaxed text-neutralink">{copy.settingsPage.intro}</p>

        {!storageOk && (
          <p
            role="alert"
            className="mt-4 rounded-2xl border border-accent/25 bg-white px-4 py-3 text-sm font-medium leading-relaxed text-accent"
          >
            {copy.write.storageUnavailable}
          </p>
        )}

        <section className="mt-6" aria-labelledby="playback-heading">
          <h2 id="playback-heading" className="mb-2 text-lg font-bold text-teal">
            {copy.settingsPage.playbackHeading}
          </h2>
          <div className="flex flex-col gap-2">
            {OPTIONS.map((option) => (
              <label
                key={option.key}
                htmlFor={`setting-${option.key}`}
                className="flex min-h-[64px] cursor-pointer items-start gap-3 rounded-card border border-teal/10 bg-white p-4 shadow-soft"
              >
                <input
                  id={`setting-${option.key}`}
                  type="checkbox"
                  checked={settings[option.key]}
                  onChange={(event) => toggle(option.key, event.target.checked)}
                  className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer rounded-md border-2 border-teal/40 accent-peach focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                />
                <span>
                  <span className="block font-heading text-base font-bold text-teal">
                    {option.title}
                  </span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-neutralink">
                    {option.body}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="mt-6" aria-labelledby="data-heading">
          <h2 id="data-heading" className="mb-2 text-lg font-bold text-teal">
            {copy.settingsPage.dataHeading}
          </h2>
          <div className="rounded-card border border-teal/10 bg-white p-5 shadow-soft">
            <p className="text-sm leading-relaxed text-neutralink">{copy.settingsPage.dataBody} <Link className="underline" to="/community">Manage community data</Link></p>

            {deleteState === 'done' && (
              <p role="status" className="mt-3 rounded-2xl bg-cream px-4 py-3 text-sm font-medium text-saved">
                {copy.done.deleted}
              </p>
            )}
            {deleteState === 'failed' && (
              <p role="status" className="mt-3 rounded-2xl bg-cream px-4 py-3 text-sm font-medium text-coral">
                {copy.done.deleteFailed}
              </p>
            )}

            {!confirming ? (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="mt-4 inline-flex min-h-[44px] items-center text-sm font-medium text-coral underline underline-offset-4"
              >
                {copy.done.deleteData}
              </button>
            ) : (
              <div
                role="group"
                aria-label={copy.done.deleteConfirmTitle}
                className="mt-4 rounded-2xl border border-coral/30 bg-cream p-4"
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
                    onClick={() => setConfirming(false)}
                    className="sm:flex-1"
                  >
                    {copy.done.deleteConfirmNo}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
