import { useEffect, useRef, useState } from 'react';
import { lessonTiming } from '../content/lessonTiming';
import { lessons } from '../content/lessons';
import { LessonScene } from '../visuals/LessonScene';
import { useHelp } from './HelpSheet';
import { useDocumentHidden } from '../lib/useDocumentHidden';

type Lesson = typeof lessons[number];
type Voice = keyof typeof lessonTiming;
let active: HTMLAudioElement | undefined;

export function LessonPlayer({lesson,remember}: {lesson:Lesson; remember:()=>void}) {
  const [voice, setVoice] = useState<Voice>('female');
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [started,setStarted] = useState(false);
  const ref = useRef<HTMLAudioElement>(null);
  const { isHelpOpen } = useHelp();
  const hidden = useDocumentHidden();
  const timing = lessonTiming[voice][lesson.slug];
  const part = position >= timing[2] ? 2 : position >= timing[1] ? 1 : 0;
  const progress = part + Math.min(1, Math.max(0,(position-timing[part])/(timing[part+1]-timing[part])));
  useEffect(()=>{
    if (hidden || isHelpOpen) ref.current?.pause();
  },[hidden,isHelpOpen]);
  useEffect(()=>{
    const audio = ref.current;
    return ()=>{
      audio?.pause();
      if (active===audio) active=undefined;
    };
  },[voice]);
  useEffect(()=>{
    if (!playing) return;
    const id = window.setInterval(()=>{
      if (ref.current) setPosition(ref.current.currentTime);
    },40);
    return ()=>window.clearInterval(id);
  },[playing]);
  function listen(){
    const audio=ref.current;
    if (!audio) return;
    if (!audio.paused) { audio.pause(); return; }
    if (audio.error) audio.load();
    if (audio.ended) audio.currentTime=0;
    setFailed(false);
    audio.play().catch(error=>{
      if(audio===ref.current && error.name!=='AbortError') setFailed(true);
    });
  }
  const label = failed?'Retry narration':playing?'Pause lesson':position>=timing[3]?'Replay lesson':position?'Resume lesson':'Listen to lesson';
  return <>
    <LessonScene path={lesson.path} slug={lesson.slug} progress={started&&!failed?progress:undefined}/>
    <div className="bg-teal-deep px-4 py-3 text-cream">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <button className="min-h-11 rounded-full bg-cream px-4 text-sm font-bold text-teal" onClick={listen}
          aria-label={label+' · '+lesson.title}><span aria-hidden="true">{playing?'Ⅱ':'▶'} </span>{label}</button>
        <select className="min-h-11 rounded-xl bg-teal-deep text-sm text-white" value={voice}
          aria-label={'Lesson voice · '+lesson.title} onChange={event=>{
            ref.current?.pause(); setStarted(false); setPlaying(false); setFailed(false); setPosition(0);
            setVoice(event.target.value as Voice);
          }}>
          <option value="female">Female voice</option><option value="male">Male voice</option>
        </select>
      </div>
      <audio ref={ref} key={voice} preload="none" src={'/audio/lessons/'+voice+'/'+lesson.slug+'.mp3'}
        onPlay={e=>{
          if (active!==e.currentTarget) active?.pause();
          active=e.currentTarget;
          setPlaying(true); setStarted(true);
        }} onPlaying={remember} onPause={()=>setPlaying(false)} onEnded={()=>{setPosition(timing[3]);setPlaying(false);}}
        onError={()=>{setFailed(true);setPlaying(false);}}/>
      {started&&!failed && <>
        <input type="range" className="h-10 w-full accent-peach" aria-label={'Lesson progress · '+lesson.title}
          value={Math.min(position,timing[3])} min="0" max={timing[3]} step=".1"
          onChange={e=>{const next=Number(e.target.value); if(ref.current) ref.current.currentTime=next;setPosition(next);}}/>
        <p className="text-sm leading-relaxed">{[lesson.sceneText,lesson.read,lesson.takeaway][part]}</p>
      </>}
      {failed && <p role="status" className="mt-2">Audio unavailable. Read the lesson below or retry.</p>}
    </div>
  </>;
}
