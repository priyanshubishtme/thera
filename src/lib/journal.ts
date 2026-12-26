import { readKey, writeJson } from './storage';

export const journalKey='mt:v1:journal';
export const feelings=['Calm','Hopeful','Connected','Unsure','Tense','Low','Tired'];
export const practices=['Listening','Self-kindness','Asking for help','Taking a break','Setting a boundary','Helping someone'];
export const prompts=[
  {label:'My day', question:'What happened today? What would you like to remember?'},
  {label:'Empathy',question:'What might the other person have needed? What did you need in that moment?'},
  {label:'A small win',question:'Which small action mattered to you today?'},
  {label:'Letting go',question:'What can wait until tomorrow? What would make it easier to put down?'},
];
export interface Entry {
  id:string; day:string; body:string; feeling:string; tags:string[]; prompt:string;
}
export function localDay(now=new Date()){
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
export function blankEntry():Entry {
  return {id:'',day:localDay(),body:'',tags:[],feeling:'',prompt:'My day'};
}
export function getEntries():Entry[] | null {
  const raw=readKey(journalKey);
  if(raw===null)return [];
  try {
    const data=JSON.parse(raw);
    if(!Array.isArray(data)||!data.every(e=>e && typeof e.id==='string' && typeof e.body==='string' &&
      typeof e.day==='string' && /^\d{4}-\d{2}-\d{2}$/.test(e.day) &&
      !isNaN(Date.parse(e.day)) && (e.feeling===''||feelings.includes(e.feeling)) &&
      Array.isArray(e.tags)&&e.tags.every((t:unknown)=>typeof t==='string'&&practices.includes(t)) &&
      prompts.some(p=>p.label===e.prompt)))return null;
    return data;
  } catch {return null;}
}

export function saveEntries(snapshot:Entry[],next:Entry[]){
  const current=getEntries();
  if(current===null||JSON.stringify(current)!==JSON.stringify(snapshot))return 'Another tab changed the journal. Copy your draft before reloading.';
  if(!writeJson(journalKey,next))return 'This browser could not save the change. Your draft is still here.';
  return '';
}

export function insight(entries:Entry[],days:number){
  const cutoff=new Date();
  cutoff.setDate(cutoff.getDate()-days+1);
  const first=localDay(cutoff);
  const today=localDay();
  const rows=entries.filter(e=>e.day>=first&&e.day<=today);
  return {
    count:rows.length, days:new Set(rows.map(e=>e.day)).size,
    empathy:rows.filter(e=>e.prompt==='Empathy').length,
    moods:feelings.map(label=>({label,count:rows.filter(e=>e.feeling===label).length})).filter(r=>r.count>0),
    habits:practices.map(label=>({label,count:rows.filter(e=>e.tags.includes(label)).length})).filter(r=>r.count>0)
      .sort((a,b)=>b.count-a.count),
  };
}
