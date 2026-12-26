import { Link } from 'react-router-dom';
import { getPath } from '../content/paths';
import { scenes } from '../content/lessonScenes';
import { usePageState, useVisits } from '../app/visit';
import { record } from '../app/activity';
import type { lessons } from '../content/lessons';

type Lesson = typeof lessons[number];
const cues:Record<Lesson['slug'],string[]> = {
  'exam-pressure':['Choose one chapter.','Find one question you can read right now.','Underline the word that tells you what to do.'],
  'left-out':['Picture a conversation you might join.','Choose a topic everyone can see or hear.','Try a question that leaves room for a no.'],
  'inner-critic':['Recall a small mistake.','Describe just what happened, without judging yourself.','Choose one edit or decide to leave it alone.'],
  'first-line':['Think of an object in your project.','Name one detail you noticed about it.','Say that detail as your opening line.'],
  request:['Identify the last step that made sense.','Name the first part that lost you.','Ask someone to walk through that part with you, or rehearse it privately.'],
  comparison:['Recall one update you saw online.','Name just the fact it shared.','Name one thing you cannot know from that post.'],
  draft:['Pick a draft you could share.','Decide which details someone needs to review it.','Choose a stopping point for this version.'],
  conversation:['Describe the shared space without guessing intent.','Ask for a specific time to use it.','Offer another time that would also work.'],
  'busy-day':['Name something you can do now.','Write down the question that needs a reply.','Choose when to revisit it, then return to your task.'],
};

export function InlinePractice({lesson,onOpen}:{lesson:Lesson;onOpen:()=>void}){
  const visits=useVisits();
  const [open,setOpen]=usePageState('practice-open',false);
  const [count,advance]=usePageState('practice-count',0);
  const steps=cues[lesson.slug];
  return <div className="guided-task">
    <button className="guided-toggle" aria-expanded={open}
      aria-controls="local-practice" onClick={()=>{if(!open)onOpen();setOpen(!open);}}>
      {open?'Close exercise':'Try a guided exercise'}
    </button>
    <div id="local-practice" hidden={!open} className="mt-4">
      <p className="mb-2">{lesson.tryIt}</p>
      <progress aria-label="Lesson exercise progress" className="h-2 w-full accent-[#915432]" value={count} max={steps.length}/>
      <div aria-live="polite" className="my-3">
        <p className="text-sm font-bold text-accent">{count===3?'Exercise complete':'Step '+(count+1)+' of 3'}</p>
        <p className="mt-2 leading-relaxed">{steps[count]??lesson.takeaway}</p>
      </div>
      <label className="mb-4 block text-sm font-bold">
        Try a line of your own <span className="font-normal">(optional)</span>
        <textarea rows={3} maxLength={600} autoComplete="off" spellCheck={false}
          placeholder={scenes[lesson.slug].starter} aria-describedby="scratch-help"/>
      </label>
      <p className="mb-3 text-sm" id="scratch-help">This draft clears when you leave the lesson.</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {count>0 && <button className="min-h-11 underline" onClick={()=>advance(count-1)}>Previous step</button>}
        <button className="practice-next min-h-11 rounded-xl font-bold" onClick={()=>{
          if(count<3)record(visits,'guided',lesson.slug);
          advance(count===3?0:count+1);
        }}>{['Next step','Next step','Finish exercise','Start again'][count]}</button>
      </div>
      {count===3 && <Link className="mt-3 inline-flex min-h-11 items-center font-bold underline"
        to={'/path/'+lesson.path+'/story'}>Watch the related story · {getPath(lesson.path)?.title}</Link>}
    </div>
  </div>;
}
