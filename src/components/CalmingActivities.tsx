import { PracticeCards } from './PracticeCards';
import { useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useVisitState } from '../app/visit';
import { CALMING_EVIDENCE } from '../content/exercises';
import { EvidenceLink } from './EvidenceLink';
const colours = [
  { name: 'Teal', hex: '#1b5e5e' }, { name: 'Clay', hex: '#a3562a' },
  { name: 'Sage', hex: '#668674' }, { name: 'Peach', hex: '#e8a87c' },
];
const prompts = [
  'Look for a shape near you. Follow its edges with your eyes, without needing to name it.',
  'Notice a sound, or the texture of something within reach. Choose whichever feels comfortable.',
  'Choose one ordinary object. Notice a detail you had not paid attention to before.',
];
export function CalmingActivities() {
  const { hash } = useLocation();
  const [colour, setColour] = useState(colours[0].hex);
  const [tiles, setTiles] = useVisitState('colours', Array<string>(12).fill(''));
  const [previous, setPrevious] = useState<string[] | null>(null);
  const [step, setStep] = useVisitState('noticed', 0);
  const painted = tiles.filter(Boolean).length;
  function change(next: string[]) { setPrevious(tiles); setTiles(next); }
  return <section className="mt-8" aria-labelledby="calming-title">
    <p className="text-xs font-bold uppercase tracking-widest text-accent">A quieter pause · Optional</p>
    <h2 id="calming-title" className="mt-2 font-heading text-2xl font-bold text-teal">Something gentle to do</h2>
    <p className="mt-2 text-sm text-neutralink">No scores or time limits. Try any activity and stop whenever you like.</p>
    <details id="colour" open={hash==='#colour'} className="mt-4 scroll-mt-36 rounded-3xl border border-teal/15 bg-white p-5">
      <summary className="min-h-11 cursor-pointer font-heading text-xl font-bold text-teal">Colour pause</summary>
      <p className="mb-4 text-sm leading-relaxed">Choose a colour, then tap a petal. Recolour it as often as you like. With a keyboard, choose a colour using the arrow keys, then Tab to a petal and press Enter.</p>
      <fieldset><legend className="text-sm font-bold">Your colour</legend>
        <div className="mt-2 flex flex-wrap gap-2">{colours.map(item => <label key={item.hex} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-teal/20 px-3">
          <input type="radio" name="paint" value={item.hex} checked={colour === item.hex} onChange={() => setColour(item.hex)} className="accent-teal" />
          <span aria-hidden="true" className="h-4 w-4 rounded-full" style={{ background: item.hex }} /><span className="text-sm">{item.name}</span>
        </label>)}</div>
      </fieldset>
      <div className="mx-auto my-5 grid max-w-sm grid-cols-4 gap-3 rounded-3xl bg-cream p-4" role="group" aria-label="Colour garden">
        {tiles.map((tile, i) => <button key={i} aria-label={`Petal ${i + 1}, ${colours.find(item => item.hex === tile)?.name ?? 'unpainted'}`}
          onClick={() => change(tiles.map((old, j) => j === i ? colour : old))}
          className="aspect-square min-h-11 rounded-[50%_8%_50%_8%] border-2 border-teal/35"
          style={{ background: tile || '#fff' }}><span className="rounded-full bg-cream px-1.5 text-xs font-bold text-teal">{i + 1}</span></button>)}
      </div>
      <p role="status" className="text-sm">{painted === 12 ? 'Your garden is full of colour. Keep playing, or leave it here.' : `${painted} of 12 petals coloured. There is no need to finish them all.`}</p>
      <div className="mt-2 flex gap-3">
        <button disabled={!previous} className="min-h-11 font-bold text-teal underline disabled:opacity-40" onClick={() => { if (previous) { setTiles(previous); setPrevious(null); } }}>Undo</button>
        <button disabled={!painted} className="min-h-11 font-bold text-teal underline disabled:opacity-40" onClick={() => change(Array<string>(12).fill(''))}>Clear garden</button>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-neutralink">Inspired by university colouring research. This digital game has not been tested for anxiety relief.</p>
      <EvidenceLink evidenceIds={CALMING_EVIDENCE.colour} />
    </details>
    <details id="notice" open={hash==='#notice'} className="mt-4 scroll-mt-36 rounded-3xl border border-teal/15 bg-white p-5">
      <summary className="min-h-11 cursor-pointer font-heading text-xl font-bold text-teal">Notice your surroundings</summary>
      <p className="text-sm">Keep your eyes open. Use a comfortable sense, or skip any prompt.</p>
      <div className="my-4 rounded-2xl bg-cream p-5" aria-live="polite" aria-atomic="true">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">{step < 3 ? `Moment ${step + 1} of 3` : 'A pause, complete'}</p>
        <p className="mt-3 font-heading text-lg text-teal">{step < 3 ? prompts[step] : 'Let your attention return to what you want to do next. You can revisit this whenever you like.'}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {step < 3 && <button className="min-h-11 rounded-full bg-teal px-5 font-bold text-white" onClick={() => setStep(step + 1)}>{step === 2 ? 'Finish this pause' : 'Next moment'}</button>}
        {step > 0 && <button className="min-h-11 px-2 font-bold text-teal underline" onClick={() => setStep(0)}>Start again</button>}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-neutralink">A brief attention exercise inspired by mindfulness. The linked study tested an eight-week course, not this activity.</p>
      <EvidenceLink evidenceIds={CALMING_EVIDENCE.notice} />
    </details>
    <PracticeCards />
  </section>;
}
