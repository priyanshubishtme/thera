import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { lessonTiming } from '../content/lessonTiming';
import { lessons } from '../content/lessons';
import { scenes, filmPosition } from '../content/lessonScenes';
import { Film, SceneFrame } from '../visuals/Film';
import { shouldReduceMotion } from '../lib/settings';
import { InlinePractice } from './InlinePractice';
import { clockTime, MediaIcon } from './MediaIcon';
import { useHelp } from './HelpSheet';
import { useDocumentHidden } from '../lib/useDocumentHidden';
import { usePageState } from '../app/visit';

type Lesson = typeof lessons[number];
type Voice = keyof typeof lessonTiming;
type Props = {lesson:Lesson; remember:()=>void; mode:'listen'|'watch'|'read'};
const sentences=(text:string)=>text.split(/(?<=[.!?]) +/);

export function LessonPlayer({lesson,remember,mode}:Props) {
  const [entry]=useState(mode);
  const [reading,showReading]=useState(entry==='read');
  const [choice,choose]=usePageState<number | undefined>('answer',undefined);
  const [voice,setVoice]=usePageState<Voice>('voice','female');
  const [position,setPosition]=usePageState('lesson-position',0);
  const [playing,setPlaying]=useState(false);
  const [failed,setFailed]=useState(false);
  const [started,setStarted]=useState(position>0);
  const [muted,setMuted]=useState(entry==='watch');
  const [rate,setRate]=useState(1);
  const [captions,setCaptions]=useState(true);
  const [still]=useState(shouldReduceMotion);
  const [fullError,setFullError]=useState(false);
  const [spoken,setSpoken]=useState(false);
  const [reply,setReply]=useState(false);
  const [replyPaused,setReplyPaused]=useState(false);
  const [replyError,setReplyError]=useState(false);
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
  const scene=scenes[lesson.slug];
  const edit=lessonTiming.female[lesson.slug];
  const {line:index,seconds:picture,scale}=filmPosition(position,timing,edit);
  const chapters=[0,story.length,question];
  const part=index>=question?2:index>=story.length?1:0;
  const [detailCue,detailTitle,detail]=scene.detail;
  useEffect(()=>{
    if(hidden || isHelpOpen)pauseAll();
  },[hidden,isHelpOpen]);
  useEffect(()=>{
    const audio=ref.current;
    const feedback=response.current;
    return ()=>{audio?.pause();feedback?.pause();};
  },[voice]);
  useEffect(()=>{
    if (!playing) return;
    let last=performance.now();
    const timer=window.setInterval(()=>{
      const now=performance.now();
      const elapsed=(now-last)/1000;
      last=now;
      if(failed)setPosition(t=>Math.min(duration,t+elapsed*rate));
      else if(ref.current)setPosition(ref.current.currentTime);
    },50);
    return ()=>window.clearInterval(timer);
  },[playing,failed,rate,duration]);
  useEffect(()=>{
    if(failed && position>=duration)setPlaying(false);
  },[failed,position,duration]);

  function play(audio:HTMLAudioElement|null){
    if(!audio || hidden || isHelpOpen)return;
    const main=audio===ref.current;
    if(audio.error)audio.load();
    audio.playbackRate=rate;
    if(main){
      if(position>=duration)setPosition(0);
      audio.currentTime=position>=duration?0:position;
    }else if(audio.ended)audio.currentTime=0;
    audio.play().catch(error=>{
      if(error.name==='AbortError'||error.name==='NotAllowedError')return;
      if(main && ref.current===audio){
        setStarted(true);setFailed(true);setPlaying(true);
      }else if(response.current===audio)setReplyError(true);
    });
  }
  function pauseAll(){
    ref.current?.pause();
    response.current?.pause();
    setPlaying(false);
  }
  function listen(){
    if(playing||reply)pauseAll();
    else if(failed){
      if(position>=duration)setPosition(0);
      setStarted(true);setPlaying(true);
    }else play(ref.current);
  }
  useEffect(()=>{
    if(entry==='read') return;
    const id=requestAnimationFrame(()=>play(ref.current));
    return ()=>cancelAnimationFrame(id);
  },[entry]);

  function feedback(i:number,resume=false){
    pauseAll();
    const audio=response.current;
    if(!audio)return;
    setReplyError(false);
    const url='/audio/lessons/'+voice+'/'+lesson.slug+'-'+i+'.mp3';
    if(!resume || audio.getAttribute('src')!==url)audio.src=url;
    setStarted(true);
    play(audio);
  }
  function answer(i:number){
    choose(i);
    setReplyPaused(false);setReplyError(false);
    if(spoken&&!muted)feedback(i);
    else pauseAll();
  }
  const active=playing||reply;
  const label=reply?'Pause answer':playing?'Pause lesson':position>=duration?'Replay lesson':position?'Resume lesson':'Listen to lesson';
  const seek=(value:number)=>{
    response.current?.pause();
    const next=Math.min(duration,Math.max(0,value));
    if(ref.current)ref.current.currentTime=next;
    setStarted(true);setPosition(next);
  };

  return <div className="lesson-layout">
    <div className="min-w-0">
      <section aria-label="Lesson film" className="cinema" tabIndex={0} onKeyDown={e=>{
        if(e.target!==e.currentTarget)return;
        if(e.key===' ')listen();
        else if(e.key==='ArrowLeft')seek(position-5);
        else if(e.key==='ArrowRight')seek(position+5);
        else return;
        e.preventDefault();
      }}>
        <div className="relative aspect-video overflow-hidden">
          <Film slug={lesson.slug} playing={playing} still={still} seconds={picture}
            speed={rate*scale}/>
          {started && !reply && index===detailCue && <div className="scene-insert" aria-hidden="true">
            <small>{detailTitle}</small>{detail}
          </div>}
          <button className="film-hit" aria-label={active?'Pause film':'Play film'} onClick={listen}>
            {!active&&<span><MediaIcon name={position>=duration?'replay':'play'}/></span>}
          </button>
          {started && (captions||muted||failed) && <p className="film-subtitle">
            {reply && choice!==undefined?lesson.answers[choice]:lines[index]}
          </p>}
        </div>
        <div className="film-bar">
          <div className="flex items-center gap-3">
            <input type="range" className="min-w-0 flex-1" aria-label="Lesson progress"
              aria-valuetext={clockTime(position)+' of '+clockTime(duration)}
              value={Math.min(position,duration)} min="0" max={duration} step=".1"
              onChange={e=>seek(Number(e.target.value))}/>
            <span className="text-xs tabular-nums">{clockTime(position)} / {clockTime(duration)}</span>
          </div>
          <div className="film-tools">
            <button title={label} aria-label={label} onClick={listen}>
              <MediaIcon name={active?'pause':position>=duration?'replay':'play'}/>
            </button>
            <button title="Back 5 seconds" onClick={()=>seek(position-5)}><MediaIcon name="back"/></button>
            <button title="Forward 5 seconds" onClick={()=>seek(position+5)}><MediaIcon name="forward"/></button>
            <button title={muted?'Unmute':'Mute'} aria-pressed={!muted} onClick={()=>{
              if(muted)setSpoken(true);
              response.current?.pause();setMuted(!muted);
            }}><MediaIcon name={muted?'mute':'sound'}/></button>
            <button title="Captions" disabled={muted||failed} aria-pressed={captions||muted||failed}
              onClick={()=>setCaptions(!captions)}><MediaIcon name="captions"/></button>
            {document.fullscreenEnabled&&<button title="Toggle fullscreen" onClick={async e=>{
              try{
                if(document.fullscreenElement)await document.exitFullscreen();
                else await e.currentTarget.closest('section')?.requestFullscreen();
              }catch{setFullError(true);}
            }}><span className="expand-film"><MediaIcon name="expand"/></span><span className="shrink-film"><MediaIcon name="shrink"/></span></button>}
          </div>
          <div className="film-settings">
            <select value={voice} aria-label="Lesson voice" onChange={event=>{
              pauseAll();setStarted(false);setSpoken(false);setPlaying(false);setFailed(false);setPosition(0);
              setReplyPaused(false);setReplyError(false);setReply(false);
              setVoice(event.target.value as Voice);
            }}>
              <option value="female">Female voice</option><option value="male">Male voice</option>
            </select>
            <select aria-label="Lesson speed" value={rate} onChange={e=>{
              const speed=Number(e.target.value);setRate(speed);
              if(ref.current)ref.current.playbackRate=speed;
              if(response.current)response.current.playbackRate=speed;
            }}>{[.8,1,1.15,1.25].map(value=><option key={value} value={value}>{value}×</option>)}</select>
          </div>
          {fullError&&<p role="alert">Fullscreen is unavailable here.</p>}
          <audio ref={ref} muted={muted} key={voice} preload="metadata" src={'/audio/lessons/'+voice+'/'+lesson.slug+'.mp3'}
            onPlay={()=>{setSpoken(!muted);setPlaying(true);setStarted(true);}} onPlaying={()=>{setFailed(false);if(!muted)remember();}} onPause={()=>setPlaying(false)}
            onEnded={()=>{setPosition(duration);setPlaying(false);}} onError={()=>setFailed(true)}/>
          <audio key={'feedback-'+voice} ref={response} preload="none"
            onPlay={()=>{setReply(true);setReplyPaused(false);}}
            onPause={e=>{setReply(false);setReplyPaused(!e.currentTarget.ended && e.currentTarget.currentTime>0);}}
            onError={()=>{setReplyError(true);setReply(false);}}/>
          {failed && <p role="alert">Audio unavailable. You can keep watching with captions.{' '}
            <button className="min-h-11 font-bold underline" onClick={()=>{pauseAll();play(ref.current);}}>Retry audio</button>
          </p>}
        </div>
      </section>
      <nav aria-label="Film chapters" className="chapter-strip">
        {chapters.map((line,i)=><button key={line} aria-current={part===i?'step':undefined}
          onClick={()=>seek(line===0?0:timing[line]+.18)}>
          <span className="chapter-image">
            <SceneFrame slug={lesson.slug} seconds={edit[line]+.55}/>
            <time>{clockTime(timing[line])}</time>
          </span>
          {scene.chapters[i]}
        </button>)}
      </nav>
      <button className="lesson-jump w-full" onClick={()=>{
        pauseAll();
        const question=document.getElementById('lesson-question');
        question?.focus({preventScroll:true});
        question?.scrollIntoView({block:'start'});
      }}>Go to the question and exercise <span aria-hidden="true">↓</span></button>
    </div>
    <section id="lesson-question" tabIndex={-1} aria-label="Question and exercise" className="decision">
      <div className="decision-intro">
        <p className="eyebrow">{scene.person}’s story</p>
        <p>{scene.dilemma}</p>
      </div>
      <fieldset>
        <legend>{lesson.prompt}</legend>
        {lesson.options.map((option,i)=><button key={option} aria-pressed={choice===i}
          data-speaking={playing && index===question+i+1} onClick={()=>answer(i)}>
          <strong aria-hidden="true">{i?'B':'A'}</strong><span>{option}</span>
        </button>)}
      </fieldset>
      {choice!==undefined && <div className="decision-feedback">
        <p role="status">{lesson.answers[choice]}</p>
        <button className="mr-4 min-h-11 font-bold underline" onClick={()=>{
          if(reply)response.current?.pause();
          else{setMuted(false);feedback(choice,replyPaused);}
        }}>{reply?'Pause feedback':replyPaused?'Resume feedback':'Hear feedback'}</button>
        {replyError&&<p role="alert">Feedback audio unavailable. Read the response above.</p>}
        <button className="min-h-11 underline" onClick={()=>{response.current?.pause();choose(undefined);}}>Try again</button>
      </div>}
      <InlinePractice lesson={lesson} onOpen={pauseAll}/>
    </section>
    <details className="lesson-notes" open={reading} onToggle={event=>showReading(event.currentTarget.open)}>
      <summary>Read {scene.person}’s story</summary>
      <p>{lesson.sceneText}</p>
      <p>{lesson.read}</p>
      <p className="font-bold">{lesson.takeaway}</p>
      <Link className="inline-flex min-h-11 items-center underline" to={'/sources#'+lesson.source}>Related research and limits</Link>
      <p className="text-sm">This fictional example has not been studied.</p>
    </details>
  </div>;
}
