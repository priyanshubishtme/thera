import type {PathId} from './paths';
import { EXERCISES, type Exercise } from './exercises';

export type Mode = 'full' | 'brief' | 'quiet';

const alternatives = {
  stage: {
    brief: ['A first word', 'Choose a word from your opening sentence.', 'Say just that word. Stop here if you like.'],
    quiet: ['A silent cue card', 'Imagine the first slide.', 'Choose a word that reminds you of the point.', 'Read your opening line silently, using that word.'],
  },
  ask: {
    brief: ['One missing piece', 'Pick the part that was unclear.', 'Complete “Could you explain ___?” in your head.'],
    quiet: ['A question on paper', 'Think of the last step you understood.', 'Write “What comes after ___?”', 'Read it silently. You can keep it to yourself.'],
  },
  overthinking: {
    brief: ['Name the replay', 'Notice one repeated sentence.', 'Try adding “I am having the thought that…” before it.'],
    quiet: ['A reminder for later', 'Choose a short label for the thought.', 'Pick a time when you can look at it again.', 'Write the label next to that time. Leave the rest for later.'],
  },
};

export function practiceFor(path: PathId, mode: Mode): Exercise {
  const exercise = EXERCISES[path];
  if (mode === 'full') return exercise;
  const [title,...steps] = alternatives[path][mode];
  return {...exercise, title, steps, minutes: mode==='brief'?0.5:1,
    note:'This is a shorter practice idea. The linked research covers the original approach. This variation has not been evaluated separately.'};
}
