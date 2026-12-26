import { useState } from 'react';
import type { PathId } from '../content/paths';
import { LessonScene } from '../visuals/LessonScene';

const moments = {
  stage: ['The missing first line', 'The room goes quiet. Mira sees everyone turn and thinks, “I have to get this exactly right.”',
    'She tries to remember the entire talk at once. The first sentence slips away.',
    'She looks at one word on her card. She starts with the title and leaves the rest for later.',
    ['I need the perfect opening.', 'I can read just the title.']],
  ask: ['The question that waited', 'Dev missed a step. He worries that everyone else understood it.',
    'He keeps checking whether his question sounds clever. The class moves on before he asks.',
    'He writes the step number. After class, he can point to it and ask for an example.',
    ['Could you show step two again?', 'Everyone else must know this.']],
  overthinking: ['The unanswered message', 'An evening message has no reply. Jo wonders if a joke landed badly.',
    'Jo reads it six times. Each reading brings another guess and bedtime gets later.',
    'Jo writes “No reply yet” on paper. The reason is unknown. The phone goes on the shelf.',
    ['They must be angry.', 'There is no reply yet.']],
} as const;

export function MomentStudy({path}: {path:PathId}) {
  const [title,trigger,impact,alternative,options] = moments[path];
  const [choice, choose] = useState<number>();
  const target = path === 'ask' ? 0 : 1;
  return <section className="mt-6 overflow-hidden rounded-3xl bg-white shadow-soft">
    <div className="grid items-center md:grid-cols-2">
      <div>
        <LessonScene path={path} slug="example"/>
        <div className="p-5">
          <p className="eyebrow text-accent">Animated example · 12 seconds · Silent</p>
          <h2 className="mt-2 font-heading text-2xl font-bold">{title}</h2>
          <p className="mt-2 text-sm">This is one possible pattern. Your reasons may be different.</p>
        </div>
      </div>
      <ol className="space-y-4 p-5">
        {[trigger,impact,alternative].map((line,i)=><li key={line} className="border-l-4 border-peach pl-4">
          <strong>{['What set it off','What kept it going','One change to try'][i]}</strong>
          <p className="mt-1 leading-relaxed">{line}</p>
        </li>)}
      </ol>
    </div>
    <fieldset className="border-t border-teal/10 p-5">
      <legend className="px-1 font-bold">{path==='overthinking'?'Which line describes what Jo knows?':'Which line gives a specific next step?'}</legend>
      {options.map((line,i)=><button className="mb-2 mr-2 min-h-11 rounded-2xl border border-teal/25 px-4 py-2 text-left aria-pressed:bg-teal aria-pressed:text-white"
        key={line} aria-pressed={choice===i} onClick={()=>choose(i)}>{line}</button>)}
      <p aria-live="polite">{choice===undefined?'':choice===target?alternative:'That thought is understandable. Try the other line and compare what it leaves open.'}</p>
    </fieldset>
  </section>;
}
