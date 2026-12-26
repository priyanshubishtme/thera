import { readJson, writeJson } from '../lib/storage';
import { lessons } from '../content/lessons';
import { getPath } from '../content/paths';
import type { Visits } from './visit';

export const labels = {
  story:'Story played', lesson:'Lesson opened', audio:'Lesson audio played',
  guided:'Lesson exercise tried', exercise:'Exercise step tried', practice:'Practice step marked', done:'Summary opened'
};
export type Entry = {kind:keyof typeof labels; id:string; at:number};
const key='mt:v1:activity';
export function resource(entry:Entry) {
  if (entry.kind==='lesson'||entry.kind==='audio'||entry.kind==='guided') {
    const lesson=lessons.find(l=>l.slug===entry.id);
    return lesson && {title:lesson.title,to:'/lessons/'+lesson.slug};
  }
  const path=getPath(entry.id);
  return path && {title:path.title,to:'/path/'+path.id+'/'+entry.kind};
}
export function savedLog() {
  return readJson<Entry[]>(key,(items):items is Entry[]=>Array.isArray(items)&&items.length<=60&&items.every(e=>
    e && Object.hasOwn(labels,e.kind) && typeof e.id==='string' && Number.isSafeInteger(e.at) &&
    e.at>0 && e.at<8640000000000000 && !!resource(e)));
}
export function activityLog(visits:Visits) {
  return visits.get('activity')?.log ?? savedLog() ?? [];
}
export function record(visits:Visits,kind:Entry['kind'],id:string) {
  const at=Date.now();
  const saved=savedLog();
  const previous=visits.get('activity')?.unsaved ? activityLog(visits) : saved ?? activityLog(visits);
  const log=[{kind,id,at},...previous.filter(e=>e.id!==id||e.kind!==kind||
    new Date(e.at).toDateString()!==new Date(at).toDateString())].slice(0,60);
  const unsaved=!!saved && !writeJson(key,log);
  visits.set('activity',{log,unsaved});
}
export function saveLog(log:Entry[]) {return writeJson(key,log);}
export const activityKey=key;
