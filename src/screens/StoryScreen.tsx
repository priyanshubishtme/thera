import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useVisitState } from '../app/visit';
import { buttonClasses } from '../components/Button';
import { Header } from '../components/Header';
import { useHelp } from '../components/HelpSheet';
import { InvalidPath } from '../components/InvalidPath';
import { VisualBoundary } from '../components/VisualBoundary';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';
import { narrationPath, STORIES, type NarrationVoice } from '../content/stories';
import { loadSettings, shouldReduceMotion } from '../lib/settings';
import { useDocumentHidden } from '../lib/useDocumentHidden';

import { SceneIllustration } from '../visuals/SceneIllustration';

function SceneStill() {
  return (
    <div
      aria-hidden="true"
      data-visual="still"
      className="absolute inset-0 bg-[linear-gradient(160deg,#07152F_0%,#123A6B_65%,#0C2549_100%)]"
    />
  );
}

export function StoryScreen() {
  const { id } = useParams();
  const path = getPath(id);
  const [index, setIndex] = useVisitState('scene', 0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useVisitState('elapsed', 0);
  const [settings] = useState(() => loadSettings());
  const [still] = useState(shouldReduceMotion);
  const [soundOn, setSoundOn] = useState(settings.sound);
  const [voice, setVoice] = useVisitState('voice', 'male');
  const [followVoice, setFollowVoice] = useVisitState('followVoice', false);
  const [lineEnded, setLineEnded] = useState(false);
  const [clip, setClip] = useState<{ src: string; seconds: number }>();
  const [audioFailed, setAudioFailed] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [replay, setReplay] = useState(0);
  const { isHelpOpen } = useHelp();
  const hidden = useDocumentHidden();

  const story = path ? STORIES[path.id] : null;
  const total = story ? story.scenes.length : 0;
  const scene = story ? story.scenes[index] : null;
  const audioPath = scene ? narrationPath(scene, voice) : undefined;

  useEffect(() => {
    if (hidden || isHelpOpen) setPlaying(false);
  }, [hidden, isHelpOpen]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [playing, index, replay, voice]);

  useEffect(() => {
    if (!story || !scene) return;
    const advance = followVoice && soundOn && playing && lineEnded && !audioFailed;
    if (elapsed < scene.seconds && !advance) return;
    setLineEnded(false);
    if (index < story.scenes.length - 1) {
      setIndex(index + 1);
      setElapsed(0);
      setAudioFailed(false);
    } else {
      setElapsed(scene.seconds);
      setPlaying(false);
    }
  }, [elapsed, scene, index, story, followVoice, soundOn, playing, lineEnded, audioFailed]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !playing || !soundOn) return;
    // Retain sub-second position on resume. Explicit replays and seeks reset it.
    if (Number.isFinite(audio.duration)) {
      if (elapsed >= audio.duration || (elapsed > 0 && audio.ended)) {
        setLineEnded(true);
        return;
      }
      if (Math.abs(audio.currentTime - elapsed) >= 1) audio.currentTime = elapsed;
    }
    let cancelled = false;
    audio.play().then(
      () => { if (!cancelled) setAudioFailed(false); },
      () => { if (!cancelled) setAudioFailed(true); },
    );
    return () => {
      cancelled = true;
      audio.pause();
    };
  }, [playing, soundOn, audioPath, replay]);


  if (!path || !story || !scene) return <InvalidPath />;

  const hasAudio = Boolean(audioPath);
  const isLast = index === total - 1;
  const finished = isLast && elapsed >= scene.seconds;
  const closing = isLast && (finished || lineEnded || !playing);
  const ending = copy.story.endings[path.id];
  const displaySeconds = followVoice && soundOn && !audioFailed && clip && clip.src === audioPath
    ? Math.min(scene.seconds, clip.seconds)
    : scene.seconds;
  const showCaptions = settings.captions || !hasAudio || !soundOn || audioFailed;

  const goToScene = (nextIndex: number) => {
    setLineEnded(false);
    setIndex(Math.max(0, Math.min(total - 1, nextIndex)));
    setElapsed(0);
    setAudioFailed(false);
  };

  const restartLine = () => {
    if (audioRef.current?.error) audioRef.current.load();
    else if (audioRef.current) audioRef.current.currentTime = 0;
    setLineEnded(false);
    setElapsed(0);
    setAudioFailed(false);
    setReplay((value) => value + 1);
  };

  const togglePlay = () => {
    if (!playing && finished) goToScene(0);
    setPlaying((value) => !value);
  };

  return (
    <div className="on-dark relative isolate flex flex-1 flex-col overflow-clip bg-night text-cream">
      <SceneStill />
      <div className="relative z-10 flex flex-1 flex-col">
        <Header backTo={`/path/${path.id}`} tone="dark" />

        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 pb-10 pt-3 focus:outline-none sm:px-6 sm:pt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
            <h1 className="font-heading text-xl font-bold sm:text-3xl">{copy.story.heading.replace('{path}', path.title)}</h1>
            <span className="text-sm text-peach">{copy.story.sceneCounter
              .replace('{n}', String(index + 1)).replace('{total}', String(total))}</span>
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-8">
            <div className="min-w-0">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-night shadow-card">
                <div className="relative aspect-video">
                  <VisualBoundary fallback={<SceneStill />}>
                    <SceneIllustration key={scene.id + '-' + replay} pathId={path.id} sceneIndex={index}
                      motion={still ? 'still' : playing ? 'playing' : 'paused'} />
                  </VisualBoundary>
                </div>
                <div aria-live="polite" aria-atomic="true"
                  className="flex min-h-20 items-center justify-center px-4 py-3 text-center sm:min-h-24 sm:px-7">
                  {showCaptions ? (
                    <p className="text-balance font-heading text-lg font-bold leading-snug sm:text-2xl">{scene.caption}</p>
                  ) : <p className="text-sm text-cream/80">{copy.story.captionsHidden}</p>}
                </div>
              </div>

              <div className="mt-1 flex items-center gap-4 text-xs tabular-nums text-cream/85">
                <input
                  type="range"
                  min={0}
                  max={displaySeconds}
                  step={1}
                  value={Math.min(elapsed, displaySeconds)}
                  onChange={(event) => {
                    const time = Number(event.target.value);
                    setElapsed(time);
                    const audio = audioRef.current;
                    setLineEnded(Boolean(audio && time >= audio.duration));
                    if (audio && Number.isFinite(audio.duration)) {
                      audio.currentTime = Math.min(time, audio.duration);
                      if (playing && soundOn && audio.paused && time < audio.duration) {
                        setReplay((value) => value + 1);
                      }
                    }
                  }}
                  aria-label={copy.story.seekLabel}
                  className="h-11 min-w-0 flex-1 cursor-pointer accent-peach"
                />

                {hasAudio && audioPath && (
                  <audio
                    ref={audioRef}
                    src={audioPath}
                    preload="none"
                    onError={() => setAudioFailed(true)}
                    onEnded={() => setLineEnded(true)}
                    onLoadedMetadata={(event) => {
                      const audio = event.currentTarget;
                      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
                      setClip({ src: audioPath, seconds: Math.ceil(audio.duration) });
                      audio.currentTime = Math.min(elapsed, audio.duration);
                      setLineEnded(elapsed >= audio.duration);
                    }}
                    className="hidden"
                  />
                )}
                <span>
                  {copy.story.timeOf.replace('{elapsed}', String(Math.min(elapsed, displaySeconds)))
                    .replace('{total}', String(displaySeconds))}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm text-cream">
                <label className="flex min-w-0 flex-col gap-1">
                  {copy.story.voiceLabel}
                  <select
                    value={voice}
                    onChange={(event) => {
                      setVoice(event.target.value as NarrationVoice);
                      setLineEnded(false);
                      if ((playing && soundOn) || finished) setElapsed(0);
                      setAudioFailed(false);
                    }}
                    className="min-h-11 w-full rounded-xl border border-white/25 bg-night-mid px-2 text-cream"
                  >
                    <option value="male">{copy.story.maleVoice}</option>
                    <option value="female">{copy.story.femaleVoice}</option>
                  </select>
                </label>
                <label className="flex min-w-0 flex-col gap-1">
                  {copy.story.paceLabel}
                  <select
                    value={followVoice ? 'voice' : 'fixed'}
                    onChange={(event) => setFollowVoice(event.target.value === 'voice')}
                    className="min-h-11 w-full rounded-xl border border-white/25 bg-night-mid px-2 text-cream"
                  >
                    <option value="fixed">{copy.story.fixedPace}</option>
                    <option value="voice">{copy.story.voicePace}</option>
                  </select>
                </label>
              </div>
              <div className="mt-3 flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
                <button
                  type="button"
                  className={buttonClasses('primary', 'w-full flex-1 px-2 text-center')}
                  onClick={() => {
                    restartLine();
                    setSoundOn(true);
                    setPlaying(true);
                  }}
                >
                  {soundOn && playing ? copy.story.repeat : copy.story.listen}
                </button>
                <div className="flex w-full items-center justify-evenly gap-1 rounded-full bg-white/10 p-1 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => goToScene(index - 1)}
                    disabled={index === 0}
                    aria-label={copy.story.previous}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-full text-cream hover:bg-white/10 disabled:opacity-40"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                      <path d="M6 5h2v14H6zM20 5v14L9 12z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? copy.story.pause : finished ? copy.story.replay : copy.story.play}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-night hover:bg-cream"
                  >
                    {playing ? (
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                        <path d="M7 5h4v14H7zM13 5h4v14h-4z" />
                      </svg>
                    ) : (
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                        <path d="M7 4v16l13-8z" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => goToScene(index + 1)}
                    disabled={isLast}
                    aria-label={copy.story.next}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-full text-cream hover:bg-white/10 disabled:opacity-40"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                      <path d="M16 5h2v14h-2zM4 5v14l11-7z" />
                    </svg>
                  </button>

                  {hasAudio && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!soundOn && !finished) restartLine();
                        setSoundOn(!soundOn);
                      }}
                      aria-label={soundOn ? copy.story.soundOff : copy.story.soundOn}
                      aria-pressed={soundOn}
                      className="inline-flex h-12 w-12 items-center justify-center rounded-full text-cream hover:bg-white/10"
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 5 6 9H3v6h3l5 4z" />
                        {soundOn ? (
                          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
                        ) : (
                          <path d="m16 9 6 6M22 9l-6 6" />
                        )}
                      </svg>
                    </button>
                  )}
                </div>
              </div>
              {audioFailed && (
                <p role="status" className="mt-2 rounded-2xl bg-white/10 px-4 py-2 text-sm text-cream">
                  {copy.story.audioFailed}
                </p>
              )}
              {finished ? (
                <p role="status" className="mt-4 text-center text-sm text-cream">{copy.story.finished}</p>
              ) : lineEnded && soundOn && !audioFailed && (
                <p className="mt-4 text-center text-sm text-cream/85">
                  {isLast ? copy.story.finalHint : copy.story.pauseHint}
                </p>
              )}
              {followVoice && !soundOn && <p className="mt-2 text-center text-sm">{copy.story.listenHint}</p>}
            </div>

            <div className="flex min-w-0 flex-col gap-4">
              <section aria-labelledby="transcript-title"
                className="order-2 rounded-3xl border border-white/15 bg-night/50 p-4 lg:order-1 lg:p-5">
                <h2 id="transcript-title" className="font-heading text-xl font-bold">{copy.story.transcript}</h2>
                <p className="mb-3 mt-1 text-sm text-cream/75">{copy.story.jump}</p>
                <ol className="flex flex-col gap-1">
                  {story.scenes.map((item, i) => (
                    <li key={item.id}>
                      <button type="button" aria-current={i === index ? 'true' : undefined}
                        onClick={() => {
                          if (i === index) restartLine();
                          else goToScene(i);
                          document.getElementById('main')?.focus({ preventScroll: true });
                          document.documentElement.scrollTop = 0;
                        }}
                        className={`flex min-h-14 w-full items-start gap-3 rounded-xl p-3 text-left text-sm leading-relaxed ${i === index ? 'bg-peach text-peach-ink' : 'text-cream/90 hover:bg-white/10'}`}>
                        <span className="sr-only">{copy.story.transcriptScene.replace('{n}', String(i + 1))}</span>
                        <span aria-hidden="true" className="font-bold tabular-nums">0{i + 1}</span>
                        {item.caption}
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
              <div className={`order-1 flex flex-col items-center ${closing ? 'rounded-3xl bg-white/10 p-5' : 'lg:order-2'}`}>
                {closing && (
                  <section className="mb-5 w-full" aria-labelledby="story-ending">
                    <h2 id="story-ending" className="text-lg font-bold text-peach">{copy.story.ending}</h2>
                    <p className="mt-2 leading-relaxed">{ending.moment}</p>
                    <blockquote className="mt-3 border-l-2 border-peach pl-4 font-display text-2xl italic">
                      {ending.example}
                    </blockquote>
                    <p className="mt-4 font-bold">{copy.write.prompts[path.id]}</p>
                  </section>
                )}
                <Link to={`/path/${path.id}/write`} className={buttonClasses('secondary', 'w-full')}>
                  {copy.story.watched} <span aria-hidden="true">→</span>
                </Link>
                <Link to={`/path/${path.id}/exercise`} className="inline-flex min-h-12 items-center text-sm font-bold underline underline-offset-4">
                  {closing ? copy.story.tryIt : copy.story.skip}
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
