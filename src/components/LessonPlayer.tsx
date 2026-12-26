import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { lessonTiming } from '../content/lessonTiming';
import { lessons } from '../content/lessons';
import { LessonScene } from '../visuals/LessonScene';
import { useHelp } from './HelpSheet';
import { useDocumentHidden } from '../lib/useDocumentHidden';
import { usePageState } from '../app/visit';

type Lesson = typeof lessons[number];
type Voice = keyof typeof lessonTiming;
type Props = {lesson:Lesson; remember:()=>void; mode:'listen'|'watch'|'read'};
const sentences=(text:string)=>text.split(/(?<=[.!?]) +/);

export function LessonPlayer({lesson,remember,mode}:Props) {
  const [entry]=useState(mode);
  const [choice,choose]=usePageState<number | undefined>('answer',undefined);
  const [voice,setVoice]=usePageState<Voice>('voice','female');
  const [position,setPosition]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [failed,setFailed]=useState(false);
  const [started,setStarted]=useState(false);
  const [spoken,setSpoken]=useState(false);
  const [reply,setReply]=useState(false);
  const ref=useRef<HTMLAudioElement>(null);
  const response=useRef<HTMLAudioElement>(null);
  const {isHelpOpen}=useHelp();
  const hidden=useDocumentHidden();
  const timing:readonly number[]=lessonTiming[voice][lesson.slug];
  const duration=timing[timing.length-1];
  const story=sentences(lesson.sceneText);
  const idea=sentences(lesson.read);
  const question=story.length+idea.length+1;
  const lines=[...story,...idea,lesson.takeaway,lesson.prompt,'A. '+lesson.options[0],'B. '+lesson.options[1]];
  const index=Math.min(lines.length-1,timing.filter(t=>t<=position).length-1);
  const breaks=[0,timing[story.length],timing[question-1],duration];
  const part=position>=breaks[2]?2:position>=breaks[1]?1:0;
  const progress=part+Math.min(1,(position-breaks[part])/(breaks[part+1]-breaks[part]));
  useEffect(()=>{
    if(hidden || isHelpOpen){ref.current?.pause();response.current?.pause();}
  },[hidden,isHelpOpen]);
  useEffect(()=>{
    const audio=ref.current;
    const feedback=response.current;
    return ()=>{audio?.pause();feedback?.pause();};
  },[voice]);
  useEffect(()=>{
    if (!playing) return;
    const timer=window.setInterval(()=>{if(ref.current)setPosition(ref.current.currentTime);},40);
    return ()=>window.clearInterval(timer);
  },[playing]);

  function play(audio:HTMLAudioElement|null){
    if(!audio) return;
    setFailed(false);
    if(audio.error)audio.load();
    if(audio.ended)audio.currentTime=0;
    audio.play().catch(error=>{
      if(error.name!=='AbortError' && error.name!=='NotAllowedError')setFailed(true);
    });
  }
  function listen(){
    response.current?.pause();
    if(playing)ref.current?.pause();
    else play(ref.current);
  }
  useEffect(()=>{
    if(entry!=='listen') return;
    const id=requestAnimationFrame(()=>play(ref.current));
    return ()=>cancelAnimationFrame(id);
  },[entry]);

  function answer(i:number){
    ref.current?.pause();
    const audio=response.current;
    if(!audio)return;
    audio.pause();
    choose(i);
    audio.src='/audio/lessons/'+voice+'/'+lesson.slug+'-'+i+'.mp3';
    if(spoken)play(audio);
  }
  const label=playing?'Pause lesson':position>=duration?'Replay lesson':position?'Resume lesson':'Listen to lesson';
  return <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
    <div className="min-w-0">
      <section aria-label="Lesson film" className="overflow-hidden rounded-xl bg-teal-deep text-cream shadow-card">
        <div className="relative">
          <LessonScene path={lesson.path} slug={lesson.slug} auto={entry==='watch'} narrated={playing} rate={6/(breaks[part+1]-breaks[part])} progress={started?progress:undefined}/>
          {started && <p className="pointer-events-none absolute inset-x-2 bottom-2 mx-auto w-fit max-w-[94%] rounded-xl bg-black/80 px-3 py-1 text-center text-sm font-medium text-white sm:bottom-4 sm:text-lg">
            {reply && choice!==undefined?lesson.answers[choice]:lines[index]}
          </p>}
        </div>
        <div className="px-4 pb-4">
          <input type="range" className="h-11 w-full accent-peach" aria-label="Lesson progress"
            value={Math.min(position,duration)} min="0" max={duration} step=".1"
            onChange={e=>{
              response.current?.pause();
              const next=Number(e.target.value);
              if(ref.current)ref.current.currentTime=next;
              setStarted(true);setPosition(next);
            }}/>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button className="min-h-11 rounded-full bg-cream px-4 text-sm font-bold text-teal" onClick={listen}>
              <span aria-hidden="true">{playing?'Ⅱ':'▶'} </span>{label}</button>
            <span className="text-sm tabular-nums">{Math.floor(position)} / {Math.ceil(duration)} s</span>
            <select className="min-h-11 rounded-xl bg-teal-deep text-sm text-white" value={voice}
              aria-label="Lesson voice" onChange={event=>{
                ref.current?.pause();response.current?.pause();setStarted(false);setSpoken(false);setPlaying(false);setFailed(false);setPosition(0);
                setVoice(event.target.value as Voice);
              }}>
              <option value="female">Female voice</option><option value="male">Male voice</option>
            </select>
          </div>
          <audio ref={ref} key={voice} preload="metadata" src={'/audio/lessons/'+voice+'/'+lesson.slug+'.mp3'}
            onPlay={()=>{setSpoken(true);setPlaying(true);setStarted(true);}} onPlaying={remember} onPause={()=>setPlaying(false)}
            onEnded={()=>{setPosition(duration);setPlaying(false);}} onError={()=>{setFailed(true);setPlaying(false);}}/>
          <audio ref={response} preload="none" onPlay={()=>setReply(true)} onPause={()=>setReply(false)}
            onError={()=>{setFailed(true);setReply(false);}}/>
          {failed && <p role="alert">Audio unavailable. Read the lesson below or try again.</p>}
        </div>
      </section>
      <section className="my-5 space-y-3 rounded-xl bg-white p-6 leading-relaxed">
        <h2 className="font-heading text-xl font-bold">The situation</h2>
        <p>{lesson.sceneText}</p><p>{lesson.read}</p>
        <p className="rounded-xl border-l-2 border-accent bg-cream p-4 font-bold">{lesson.takeaway}</p>
        <Link className="inline-flex min-h-11 items-center underline" to={'/sources#'+lesson.source}>Related research and limits</Link>
        <p className="text-sm">This fictional example has not been studied.</p>
      </section>
    </div>
    <section className="min-w-0 rounded-xl border border-teal/15 bg-white p-6">
      <p className="eyebrow mb-4 text-accent">Your turn</p>
      <fieldset>
        <legend className="mb-3 font-heading text-xl font-bold">{lesson.prompt}</legend>
        {lesson.options.map((option,i)=><button key={option} aria-pressed={choice===i} onClick={()=>answer(i)}
          className="mb-2 flex min-h-12 w-full items-center gap-3 rounded-lg border border-teal/15 bg-white hover:bg-cream p-3 text-left aria-pressed:bg-teal aria-pressed:text-white">
          <strong aria-hidden="true">{i?'B':'A'}</strong><span>{option}</span>
        </button>)}
      </fieldset>
      {choice!==undefined && <div className="my-3 rounded-2xl bg-cream p-4">
        <p role="status">{lesson.answers[choice]}</p>
        <button className="mr-4 min-h-11 font-bold underline" onClick={()=>{
          if(reply)response.current?.pause();
          else{setStarted(true);answer(choice);if(!spoken)play(response.current);}
        }}>{reply?'Pause feedback':'Hear feedback'}</button>
        <button className="min-h-11 underline" onClick={()=>{response.current?.pause();choose(undefined);}}>Try again</button>
      </div>}
      <h2 className="mt-5 text-xl font-bold">Try it yourself</h2>
      <p className="my-3 leading-relaxed">{lesson.tryIt}</p>
      <Link className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-teal p-3 text-center font-bold text-white" to={'/path/'+lesson.path+'/exercise'}>Try a guided exercise →</Link>
    </section>
  </div>;
}
