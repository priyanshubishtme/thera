// An animated cutaway for the narrated explanation in each short lesson.
const details:Record<string,[string,string,string]> = {
  'exam-pressure':['Revision','All three chapters','One question'],
  'left-out':['Joining in','Do I interrupt?','Wait for a pause'],
  'inner-critic':['A missed word','I always do this','I missed one word'],
  'first-line':['Our project','Where do I begin?','A broken tap'],
  request:['Calculation','Start again?','Show me line 3'],
  comparison:['One announcement','Everyone has a plan','One person has news'],
  draft:['Presentation','Keep editing','Share a draft'],
  conversation:['Shared desk','When is it free?','Ask about timing'],
  'busy-day':['Packing','Everything at once','One thing for later'],
};
export function LessonDetail({slug,t}:{slug:string;t:number}){
  const [title,first,next]=details[slug];
  const reveal=Math.max(0,Math.min(1,(t-.23)*2));
  const ease=reveal*reveal*(3-2*reveal);
  return <svg aria-hidden="true" viewBox="0 0 480 270" className="h-full w-full">
    <rect width="480" height="270" fill="#214d50"/>
    <path d="M0 0H261L106 270H0Z" fill="#306364"/>
    <circle cx="429" cy="20" r="121" fill="#ffce92" opacity=".12"/>
    <g transform={`translate(240 135) rotate(${-4+ease*5})`}>
      <rect x="-173" y="-93" width="357" height="205" rx="13" fill="#102c3c"/>
      <rect x="-178" y="-100" width="356" height="202" rx="13" fill="#fff3d6"/>
      {Array.from({length:11},(_,i)=><rect key={i} x={i*29-151} y="-113" width="10" height="25" rx="4" fill="#db9256"/>)}
      <g fill="#163e40" textAnchor="middle" fontWeight="bold">
        <text y="-52" fontSize="17" letterSpacing="1">{title}</text>
        <text y="0" fontSize="23" opacity={1-.55*ease}>{first}</text>
        <path d="M-126-6L126-9" stroke="#ab5138" strokeWidth="3" pathLength="1" strokeDasharray="1" strokeDashoffset={1-ease}/>
        <g transform={`translate(0 ${25*(1-ease)})`} opacity={ease}>
          <rect x="-154" y="23" width="308" height="52" rx="14" fill="#b9e2cb"/>
          <text y="57" fontSize="23">{next}</text>
        </g>
      </g>
    </g>
  </svg>;
}
