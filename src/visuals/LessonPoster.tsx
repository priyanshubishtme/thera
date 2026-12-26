import type { lessons } from '../content/lessons';
import { FilmFrame } from './StoryFilm';

// Each poster combines a shot from the lesson and a subject-specific sketch.
const covers:Record<string,[number,string,string]>={
  'exam-pressure':[2,'#ffd59f','M0-30a30 30 0 1 1-.1 0M0-20V0L14 8'],
  'left-out':[1,'#a6ead1','M-28-26h42v30h-21l-14 12V4h-7ZM22-10h8v29h-7v9L9 19H-4'],
  'inner-critic':[3,'#ebccfd','M-26 17L14-23L26-11L-14 29H-26ZM7-16L19-4M-18 9L-6 21'],
  'first-line':[4,'#bde5ff','M0-30C-6-17-22-4-22 7a22 22 0 1 0 44 0C22-4 6-17 0-30ZM-12 7q1 10 11 12'],
  request:[4,'#ffdda6','M-19-12C-17-37 21-35 19-14C18 0 0-4 0 12M0 24v2'],
  comparison:[1,'#ffb9b1','M-28-6H28V27H-28ZM-28-6L0-27L28-6M-28-6L0 13L28-6'],
  draft:[5,'#cce9c3','M-23-29H23V29H-23ZM-13-16H12M-13-4H4M-10 12L-3 19L13 5'],
  conversation:[0,'#ffdad1','M-26-23H26V14H9L-6 27V14H-26ZM-13-5h1M0-5h1M13-5h1'],
  'busy-day':[5,'#e0c9fa','M-26 24V-5Q-26-26 0-26T26-5V24ZM-14 23V4H14V23M-8-11H8']
};
export function LessonPoster({lesson}:{lesson:typeof lessons[number]}){
  const [beat,fill,icon]=covers[lesson.slug];
  return <div className="relative aspect-video overflow-hidden">
    <FilmFrame path={lesson.path} beat={beat} t={.78}/>
    <svg className="absolute bottom-[12%] left-[7%] w-[24%] -rotate-6 drop-shadow-md" viewBox="-43 -43 86 86" aria-hidden="true">
      <circle r="40" fill={fill} stroke="#fff5df" strokeWidth="5"/>
      <path d={icon} fill="none" stroke="#273549" strokeLinecap="round" strokeLinejoin="round" strokeWidth="5"/>
    </svg>
  </div>;
}
