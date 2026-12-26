import type { lessons } from './lessons';

type Scene = {
  person: string;
  dilemma: string;
  chapters: [string,string,string];
  detail: [number,string,string];
  starter: string;
};

export const scenes: Record<typeof lessons[number]['slug'],Scene> = {
  'exam-pressure': {
    person:'Ravi', dilemma:'Three chapters are open. The test is tomorrow. Ravi has one minute to get started.',
    chapters:['Test tomorrow','One small task','Pick a start'],
    detail:[2,'Practice paper','1. Explain the graph.'],
    starter:'I’ll start by opening…',
  },
  'left-out': {
    person:'Mina', dilemma:'Two classmates are talking about an assignment. Mina wants to join without interrupting.',
    chapters:['A new class','A pause','Join in'],
    detail:[1,'Class discussion','“What did you get for question two?”'],
    starter:'I heard you talking about…',
  },
  'inner-critic': {
    person:'Dev', dilemma:'Dev left a word off the second slide. On the way home he starts judging the entire talk.',
    chapters:['A missing word','The judgement','Name the fact'],
    detail:[0,'Sent · Slide 2','We need meet on Monday.'],
    starter:'What happened was…',
  },
  'first-line': {
    person:'Anu', dilemma:'The team measured a slow tap at school. Now Anu needs an opening line for their talk.',
    chapters:['The first slide','The slow tap','Open the talk'],
    detail:[4,'Field notes','1 bottle   ·   04 min 00 sec'],
    starter:'The first thing we noticed was…',
  },
  request: {
    person:'Imran', dilemma:'Imran understands the first two lines of a calculation. He loses the thread at line three.',
    chapters:['A missing step','Point it out','Ask the tutor'],
    detail:[1,'From line 2 to 3','2x = 12   →   x = 6'],
    starter:'I followed this part. Could we look at…',
  },
  comparison: {
    person:'Leena', dilemma:'One internship announcement makes Leena wonder if everyone else has a plan.',
    chapters:['An update','What’s missing','Check the fact'],
    detail:[0,'Class update','I got the internship!'],
    starter:'What my headline leaves out is…',
  },
  draft: {
    person:'Neel', dilemma:'Neel is still choosing a font. His teammate wants to review the main ideas before lunch.',
    chapters:['One more edit','The agreement','When to stop'],
    detail:[2,'For review · 12 pm','Title + three main points'],
    starter:'This version is ready for feedback when…',
  },
  conversation: {
    person:'Sana', dilemma:'Papers cover a shared desk. Sana needs half of it for an hour, and her colleague is still working.',
    chapters:['One desk','Two schedules','Make a request'],
    detail:[1,'Shared desk','6 pm — 7 pm   ·   Half the desk'],
    starter:'Could I use…? If that time is difficult…',
  },
  'busy-day': {
    person:'Tara', dilemma:'An unanswered email interrupts Tara’s reading. Nobody at the office can reply tonight.',
    chapters:['After hours','A note for later','Right now'],
    detail:[2,'Tomorrow · 9 am','Ask if the form arrived.'],
    starter:'Tonight I can… Tomorrow I’ll ask…',
  },
};

// The master edit follows the first voice. Map each spoken line independently
// so both readings hit the same shot even when they pause for different lengths.
export function filmPosition(time:number, cues:readonly number[], edit:readonly number[]){
  const line=Math.max(0,Math.min(cues.length-2,cues.filter(t=>t<=time).length-1));
  const scale=(edit[line+1]-edit[line])/(cues[line+1]-cues[line]);
  const seconds=edit[line]+Math.max(0,Math.min(time,cues[line+1])-cues[line])*scale;
  return {line,seconds,scale};
}
