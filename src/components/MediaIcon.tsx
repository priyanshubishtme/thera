const paths = {
  play:'M6 4L20 12 6 20Z',
  pause:'M6 4h4v16H6ZM14 4h4v16h-4Z',
  next:'M5 5l10 7-10 7ZM18 5v14',
  previous:'M19 5L9 12l10 7ZM6 5v14',
  replay:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  sound:'M3 9h4l5-4v14l-5-4H3ZM15 8q4 4 0 8m3-11q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
  expand:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',
  shrink:'M9 4v5H3m18 0h-6V4m0 16v-5h6M3 15h6v5',
  captions:'M2 5h20v14H2ZM10 10a2.5 2.5 0 1 0 0 4m8-4a2.5 2.5 0 1 0 0 4',
  back:'M10 3 5 7l5 4M5 7h9a7 7 0 1 1-7 10',
  forward:'M14 3l5 4-5 4m5-4h-9a7 7 0 1 0 7 10',
};
export function MediaIcon({name}:{name:keyof typeof paths}){
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"
    stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round"
    fill={['play','pause','previous','next'].includes(name)?'currentColor':'none'}>
    <path d={paths[name]}/>
  </svg>;
}
export const clockTime=(seconds:number)=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
