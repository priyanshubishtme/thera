import type { PathId } from './paths';

export interface OptionalExercise {
  title: string;
  detail: string;
  evidenceIds: string[];
}

export interface Exercise {
  id: string;
  pathId: PathId;
  title: string;
  minutes: number;
  evidenceIds: string[];
  steps: string[];
  note?: string;
  optional?: OptionalExercise;
}

export interface BreathingExercise {
  id: string;
  title: string;
  minutes: number;
  evidenceIds: string[];
  steps: string[];
  caution: string;
}

export const EXERCISES: Record<PathId, Exercise> = {
  stage: {
    id: 'stage-exercise',
    pathId: 'stage',
    title: 'Call it excitement',
    minutes: 1,
    evidenceIds: ['E2'],
    steps: [
      'Before you speak, notice what your body is doing.',
      "Say out loud: 'I am excited.'",
      'Say your first sentence.',
    ],
    note: 'This may change how you feel before speaking. It has not been shown to stop your mind going blank.',
  },
  ask: {
    id: 'ask-exercise',
    pathId: 'ask',
    title: 'Let the worry come with you',
    minutes: 3,
    evidenceIds: ['E1'],
    steps: [
      'Read your question to yourself.',
      "Name the worry: 'I'm noticing the thought that this sounds silly.'",
      "You don't need the worry to leave. Say the question once, out loud.",
    ],
  },
  overthinking: {
    id: 'overthinking-exercise',
    pathId: 'overthinking',
    title: 'Worry window',
    minutes: 3,
    evidenceIds: ['E5', 'E6'],
    steps: [
      'Write the thought in a few words.',
      'Choose a time later today to come back to it, for up to 30 minutes.',
      "When it returns before then, tell yourself: 'Later.' Turn back to what you are doing.",
    ],
    optional: {
      title: 'Unhook the thought',
      detail:
        'Pick one word from the thought. Repeat it aloud for about 30 seconds. You can stop if it feels worse.',
      evidenceIds: ['E6'],
    },
  },
};

export const BREATHING: BreathingExercise = {
  id: 'slow-breathing',
  title: 'Slow breathing',
  minutes: 2,
  evidenceIds: ['E7'],
  steps: [
    'Breathe in through your nose.',
    'Take one small extra sip of air.',
    'Breathe out slowly through your mouth.',
  ],
  caution: 'Stop if you feel dizzy.',
};

export const WRITING_EVIDENCE = ['E3'];
export const CALMING_EVIDENCE = { colour: ['E9'], notice: ['E10'] };
