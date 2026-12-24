import { Link, useParams } from 'react-router-dom';
import { useVisitState } from '../app/visit';
import { buttonClasses } from '../components/Button';
import { Header } from '../components/Header';
import { InvalidPath } from '../components/InvalidPath';
import { StoryPlayer } from '../components/StoryPlayer';
import { copy } from '../content/copy.en';
import { getPath } from '../content/paths';
import { STORIES } from '../content/stories';
import { STORY_TIMELINES } from '../content/storyTimeline';

export function StoryScreen() {
  const { id } = useParams();
  const path = getPath(id);
  const [position] = useVisitState('position', 0);
  if (!path) return <InvalidPath />;
  // The ending is also available in the transcript and remains useful without audio.
  const ending = copy.story.endings[path.id];
  return <div className="flex flex-1 flex-col bg-cream text-neutralink">
    <Header backTo={`/path/${path.id}`} />
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-6 focus:outline-none sm:px-6">
      <div className="mb-5">
        <p className="eyebrow text-teal">A moment you might recognise · Under a minute</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-teal sm:text-4xl">{copy.story.heading.replace('{path}', path.title)}</h1>
      </div>
      <StoryPlayer story={STORIES[path.id]} />
      <section aria-labelledby="story-ending" className="mt-6 rounded-3xl border border-teal/15 bg-white p-6 sm:p-8">
        <p className="eyebrow text-teal">From the story to your own moment</p>
        <h2 id="story-ending" className="mt-2 font-heading text-2xl font-bold text-teal">{copy.story.ending}</h2>
        <p className="mt-3 max-w-2xl leading-relaxed">{ending.moment}</p>
        <blockquote className="my-4 border-l-4 border-peach pl-4 font-display text-2xl italic text-teal">{ending.example}</blockquote>
        <p className="mb-5 max-w-2xl">{position >= STORY_TIMELINES[path.id].duration ? 'You have reached the end. ' : ''}You can reflect on your experience, or go straight to the exercise.</p>
        <div className="flex flex-wrap gap-3">
          <Link to={`/path/${path.id}/write`} className={buttonClasses('primary')}>Write a private note <span aria-hidden="true">→</span></Link>
          <Link to={`/path/${path.id}/exercise`} className={buttonClasses('secondary')}>Go to exercise</Link>
        </div>
      </section>
    </main>
  </div>;
}
