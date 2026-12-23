import type { PathId } from './paths';

export type LadderLevel = 'Easy' | 'Medium' | 'Bold';

export interface Step {
  id: string;
  level: LadderLevel;
  title: string;
  detail: string;
}

export interface Ladder {
  pathId: PathId;
  evidenceIds: string[];
  steps: Step[];
}

export const LADDERS: Record<PathId, Ladder> = {
  stage: {
    pathId: 'stage',
    evidenceIds: ['E4'],
    steps: [
      {
        id: 'stage-easy',
        level: 'Easy',
        title: 'Say two sentences out loud, alone',
        detail: 'Choose two sentences you want to say. Say them out loud when you are alone.',
      },
      {
        id: 'stage-medium',
        level: 'Medium',
        title: 'Say them to one person you trust',
        detail: 'Say the same two sentences to one person you trust.',
      },
      {
        id: 'stage-bold',
        level: 'Bold',
        title: 'Share one point in a small group',
        detail: 'Share one point in a small group. Keep it short.',
      },
    ],
  },
  ask: {
    pathId: 'ask',
    evidenceIds: ['E4'],
    steps: [
      {
        id: 'ask-easy',
        level: 'Easy',
        title: 'Write your question and say it out loud, alone',
        detail: 'Write your question in one line. Read it out loud when you are alone.',
      },
      {
        id: 'ask-medium',
        level: 'Medium',
        title: 'Ask it to a friend or classmate',
        detail: 'Ask your question to a friend or a classmate.',
      },
      {
        id: 'ask-bold',
        level: 'Bold',
        title: 'Ask one question in class',
        detail: 'Ask one question in class. One question is enough.',
      },
    ],
  },
  overthinking: {
    pathId: 'overthinking',
    evidenceIds: ['E4'],
    steps: [
      {
        id: 'overthinking-easy',
        level: 'Easy',
        title: 'Use the worry window once today',
        detail: 'Pick a time later today for your worry window. Use it once.',
      },
      {
        id: 'overthinking-medium',
        level: 'Medium',
        title: 'Send one ordinary message after reading it only once',
        detail: 'Send one ordinary message after reading it only once.',
      },
      {
        id: 'overthinking-bold',
        level: 'Bold',
        title: 'Let one conversation end without checking how it went',
        detail: 'Let one conversation end without asking for reassurance or replaying it.',
      },
    ],
  },
};
