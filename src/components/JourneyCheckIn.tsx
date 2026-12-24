import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { PathId } from '../content/paths';
export function JourneyCheckIn({ pathId }: { pathId: PathId }) {
  const [goal, setGoal] = useState('');
  const [when, setWhen] = useState('');
  return <section className="rounded-3xl border border-teal/15 bg-white p-5">
    <h2 className="font-heading text-xl font-bold text-teal">Make this moment yours</h2>
    <p className="mt-1 text-sm text-neutralink">Two optional questions. Your answers stay on this screen.</p>
    <label className="mt-4 block text-sm font-bold">What would help most today?
      <select value={goal} onChange={event => setGoal(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-teal/25 bg-cream px-3">
        <option value="">Choose if you like</option><option value="story">A moment I can relate to</option>
        <option value="write">Space to put it into words</option><option value="exercise">Something practical to try</option>
      </select>
    </label>
    <label className="mt-4 block text-sm font-bold">When does this tend to happen?
      <select value={when} onChange={event => setWhen(event.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-teal/25 bg-cream px-3">
        <option value="">Choose if you like</option><option value="before">Before the moment</option>
        <option value="during">While it is happening</option><option value="after">When I think about it afterwards</option>
      </select>
    </label>
    {when && <p className="mt-3 text-sm" role="status">{when === 'before' ? 'Keep one upcoming situation in mind as you practise.' :
      when === 'during' ? 'Use a moment that feels manageable. You can pause at any point.' : 'Choose just one remembered moment; you do not need to solve the whole day.'}</p>}
    {goal && <Link to={`/path/${pathId}/${goal}`} className="mt-3 inline-flex min-h-11 items-center font-bold text-teal underline">
      {goal === 'story' ? 'Watch the story' : goal === 'write' ? 'Write a private note' : 'Go to exercise'} →
    </Link>}
  </section>;
}
