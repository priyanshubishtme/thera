import { record } from '../app/activity';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useVisits, useVisitState } from '../app/visit';
import { useHelp } from './HelpSheet';
import { VisualBoundary } from './VisualBoundary';
import { type Story, type NarrationVoice } from '../content/stories';
import { STORY_TIMELINES } from '../content/storyTimeline';
import { loadSettings, shouldReduceMotion } from '../lib/settings';
import { useDocumentHidden } from '../lib/useDocumentHidden';
import { nightHour, type Tone } from '../visuals/MoonStory';
import { StoryFilm } from '../visuals/StoryFilm';

const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
export function StoryPlayer({ story, children }: { story: Story; children?: React.ReactNode }) {
  const logVisits=useVisits();
  const timeline = STORY_TIMELINES[story.pathId];
  const [position, setPosition] = useVisitState('position', 0);
  const [voice, setVoice] = useVisitState('voice', 'male');
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [fullError, setFullError] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [night] = useState(() => nightHour(new Date().getHours()));
  const [tone, setTone] = useVisitState('tone','auto');
  const [sound, setSound] = useState(() => loadSettings().sound);
  const [captions, setCaptions] = useState(() => loadSettings().captions);
  const [failed, setFailed] = useState(false);
  const [still] = useState(shouldReduceMotion);
  const audioRef = useRef<HTMLAudioElement>(null);
  const request = useRef(0);
  const pendingSeek = useRef<number | null>(position > 0 ? position : null);
  const { isHelpOpen } = useHelp();
  const hidden = useDocumentHidden();
  const finished = position >= timeline.duration;
  const index = Math.max(0, timeline.starts.filter(start => start <= position).length - 1);
  const scene = story.scenes[index];
  const fraction = (position - timeline.starts[index]) /
    ((timeline.starts[index + 1] ?? timeline.duration) - timeline.starts[index]);

  function pause() {
    request.current++;
    audioRef.current?.pause();
    setPlaying(false);
  }
  function seek(value: number) {
    const target = Math.min(timeline.duration, Math.max(0, value));
    pendingSeek.current = target;
    setPosition(target);
    if (audioRef.current) audioRef.current.currentTime = target;
    if (target === timeline.duration) pause();
  }
  function play() {
    if (finished) seek(0);
    const audio = audioRef.current;
    setPlaying(true);
    if (!audio) { setFailed(true); return; }
    const token = ++request.current;
    if (audio.error) audio.load();
    pendingSeek.current = !finished && position > 0 ? position : null;
    audio.currentTime = finished ? 0 : position;
    audio.muted = !sound;
    audio.playbackRate = speed;
    // Called directly from the user's click, retaining browser playback permission.
    audio.play().then(() => {
      if (token === request.current) setFailed(false);
    }).catch(() => {
      if (token === request.current) setFailed(true);
    });
  }
  useEffect(() => {
    if (hidden || isHelpOpen) pause();
  }, [hidden, isHelpOpen]);
  useEffect(() => {
    const audio = audioRef.current;
    return () => { request.current++; audio?.pause(); };
  }, []);
  useEffect(() => {
    if (!playing || !failed) return;
    const timer = window.setInterval(() => setPosition(value => Math.min(timeline.duration, value + 0.25 * speed)), 250);
    return () => window.clearInterval(timer);
  }, [playing, failed, timeline.duration, speed]);
  useEffect(() => { if (finished) pause(); }, [finished]);
  const showCaptions = captions || !sound || failed;
  const control = 'min-h-11 min-w-0 flex-1 disabled:opacity-40 rounded-xl px-1 text-base font-bold hover:bg-white/15 focus-visible:outline-peach';

  return <div className="mx-auto max-w-4xl">
    <div className="min-w-0">
      {!still && <fieldset className="mb-3 max-w-md">
        <legend className="mb-1 text-sm font-bold text-teal">What feels right now?</legend>
        <div className="flex rounded-2xl border border-teal/15 bg-white p-1">
          {(['auto','settle','bright'] as Tone[]).map(value=><button key={value}
            className="min-h-11 flex-1 rounded-xl px-1 text-sm font-bold text-teal aria-pressed:bg-teal aria-pressed:text-cream"
            onClick={()=>setTone(value)} aria-pressed={tone===value}>
            {{auto:night?'Moonlight':'Auto',settle:'Slow down',bright:'Lift me up'}[value]}
          </button>)}
        </div>
      </fieldset>}
      <div className="on-dark story-screen overflow-hidden rounded-3xl bg-teal-deep text-cream shadow-card"
        tabIndex={0} role="group" aria-label="Story playback. Space to play or pause, arrows to seek five seconds, M for sound."
        onKeyDown={event => {
          if (event.target !== event.currentTarget) return;
          switch (event.key.toLowerCase()) {
            case ' ': playing ? pause() : play(); break;
            case 'arrowleft': seek(position - 5); break;
            case 'arrowright': seek(position + 5); break;
            case 'm': setSound(value => !value); break;
            default: return;
          }
          event.preventDefault();
        }}>
        <div className="relative aspect-video overflow-hidden">
          <VisualBoundary fallback={<div className="absolute inset-0 bg-teal" data-visual="still" />}>
            <AnimatePresence initial={false}>
              <motion.div key={index} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                exit={{ opacity: 0 }} transition={{ duration: still ? 0 : 0.32 }}>
                <StoryFilm tone={tone} night={night} path={story.pathId} beat={index} t={fraction} audio={audioRef}
                  playing={playing && !failed} still={still} start={timeline.starts[index]}
                  length={(timeline.starts[index+1] ?? timeline.duration)-timeline.starts[index]} />
              </motion.div>
            </AnimatePresence>
          </VisualBoundary>
          <span className="absolute left-3 top-3 rounded-full bg-teal-deep/95 px-3 py-1 text-xs font-bold">
            {index < 2 ? 'The beginning' : index < 4 ? 'The difficult moment' : 'A way forward'}
          </span>
          <button type="button" aria-label={playing ? 'Pause illustrated scene' : 'Play illustrated scene'}
            className="absolute inset-0 grid place-items-center focus-visible:outline-peach focus-visible:-outline-offset-4"
            onClick={playing ? pause : play}>
            {!playing && <span aria-hidden="true" className="absolute right-3 top-3 grid h-11 w-11 sm:h-14 sm:w-14 place-items-center rounded-full border-2 border-white/70 bg-teal-deep/90 text-xl text-white shadow-card">
              {finished ? '↺' : '▶'}
            </span>}
          </button>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/70 to-transparent px-2 pb-2 pt-5 sm:pb-5" aria-live="polite" aria-atomic="true">
            {showCaptions && <p className="max-w-[36em] rounded-lg bg-black/80 px-3 py-1 text-center text-sm font-medium leading-snug text-white sm:text-xl">{scene.caption}</p>}
          </div>
        </div>
        <div className="bg-[#102329] px-2 pb-2 sm:px-4">
          <div className="flex items-center gap-3">
            <input aria-label="Story progress" type="range" min="0" max={timeline.duration} step="0.25" value={position}
              aria-valuetext={`${time(position)} of ${time(timeline.duration)}`}
              onChange={event => seek(Number(event.target.value))} className="h-11 min-w-0 flex-1 accent-peach" />
            <span className="text-xs tabular-nums">{time(position)} / {time(timeline.duration)}</span>
          </div>
          <div className="flex items-center justify-between gap-1">
            <button className={control + ' bg-cream !text-teal-deep hover:!bg-peach'} onClick={playing ? pause : play}
              aria-label={playing ? 'Pause story' : finished ? 'Replay story' : 'Play story'}>
              {playing ? 'Ⅱ' : finished ? '↺' : '▶'}
            </button>
            <button className={control} onClick={() => seek(timeline.starts[index - 1])} disabled={index === 0}
              aria-label="Previous scene">❮</button>
            <button className={control} onClick={() => seek(timeline.starts[index + 1])} disabled={index === 5}
              aria-label="Next scene">❯</button>
            <button className={control} aria-pressed={sound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
              onClick={() => setSound(value => !value)}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-auto h-6 w-6" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M3 9h4l5-4v14l-5-4H3Z" fill="currentColor"/>
                <path d={sound?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6'}/>
              </svg>
            </button>
            <button className={control} aria-label="Captions" aria-pressed={showCaptions}
              disabled={!sound || failed} onClick={() => setCaptions(value => !value)}>CC</button>
            {document.fullscreenEnabled && <button className={control} aria-label="Toggle fullscreen"
              onClick={async event => {
                try {
                  if (document.fullscreenElement) await document.exitFullscreen();
                  else await event.currentTarget.closest('.story-screen')?.requestFullscreen();
                } catch { setFullError(true); }
              }}>⛶</button>}
          </div>
          {fullError && <p role="alert">Fullscreen is unavailable in this browser.</p>}
        </div>
        <audio ref={audioRef} src={`/audio/${voice}/${story.pathId}-complete.mp3`} muted={!sound} preload="metadata"
          onPlaying={()=>record(logVisits,'story',story.pathId)}
          onTimeUpdate={event => {
            const current = event.currentTarget.currentTime;
            // Browsers emit a zero-time event while replacing a media source.
            // A throttled first update can already be well past the seek target.
            if (current === 0 && pendingSeek.current !== null && pendingSeek.current > 0) return;
            pendingSeek.current = null;
            if (!failed) setPosition(Math.min(current, timeline.duration));
          }}
          onError={() => setFailed(true)}
          onStalled={() => { audioRef.current?.pause(); setFailed(true); }}
          onEnded={() => { setPosition(timeline.duration); pause(); }}
          onLoadedMetadata={event => {
            event.currentTarget.playbackRate = speed;
            event.currentTarget.currentTime = pendingSeek.current ?? position;
          }} />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-bold text-teal">Narration voice
          <select value={voice} onChange={event => {
            pause(); pendingSeek.current = position; setVoice(event.target.value as NarrationVoice); setFailed(false);
          }} className="min-h-11 rounded-xl border border-teal/25 bg-white px-3">
            <option value="male">Male voice</option><option value="female">Female voice</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-bold text-teal">Playback speed
          <select className="min-h-11 rounded-xl border border-teal/25 bg-white px-3" value={speed}
            onChange={event => {
              const rate = Number(event.target.value);
              setSpeed(rate);
              if (audioRef.current) audioRef.current.playbackRate = rate;
            }}>
            {[0.7, 0.85, 1, 1.15, 1.25].map(rate => <option key={rate} value={rate}>{rate}×</option>)}
          </select>
        </label>
      </div>
      <p className="mt-2 text-sm text-neutralink">
        {!playing && !finished && (position === 0 ? 'Press Play to begin. ' : 'Press Play to resume. ')}
        {!sound && !failed && 'Turn sound on to hear the narration. '}
        Changing voice pauses at your place.
      </p>
      {failed && <div role="status" className="mt-3 rounded-xl bg-white p-4 text-sm">
        Sound could not play. The story and captions still work.
        <button className="ml-2 min-h-11 font-bold text-teal underline" onClick={play}>Retry audio</button>
      </div>}
      {finished && <p role="status" className="mt-3 font-bold text-teal">Story complete. Take your time before continuing.</p>}
    </div>
    <section aria-label="Story chapters" className="mt-3 rounded-2xl border border-teal/15 bg-white px-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-teal">Scene {index + 1} of 6</span>
        <button className="min-h-11 font-bold text-teal underline" aria-expanded={expanded} aria-controls="story-lines" onClick={()=>setExpanded(!expanded)}>
          {expanded ? 'Hide chapters' : 'Jump to a scene'}
        </button>
      </div>
      <div hidden={!expanded} id="story-lines">
      <div aria-hidden="true" className="my-4 flex gap-1">{timeline.starts.map((start,i) =>
        <span key={start} className="h-1.5 flex-1 overflow-hidden rounded-full bg-teal/10">
          <span className="block h-full bg-teal" style={{ width: (i < index ? 100 : i === index ? fraction*100 : 0)+'%' }}/>
        </span>)}</div>
      <ol className="space-y-1">{story.scenes.map((item, i) => <li key={item.id}>
        {i % 2 === 0 && <p className="px-3 pb-1 pt-3 text-xs font-bold uppercase tracking-widest text-accent">{['Arrival','The turning point','Next step'][i/2]}</p>}
        <button onClick={() => seek(timeline.starts[i])} aria-current={index === i ? 'true' : undefined}
          className={`flex min-h-14 w-full gap-3 rounded-xl p-3 text-left text-sm leading-relaxed ${index === i ? 'bg-teal text-white' : 'text-neutralink hover:bg-cream'}`}>
          <span className="sr-only">Go to scene {i + 1}: </span>
          <span className="shrink-0 font-bold tabular-nums" aria-hidden="true">{time(timeline.starts[i])}</span>{item.caption}
        </button>
      </li>)}</ol></div>
    </section>
    {children}
  </div>;
}
