import type { PathId } from './paths';

export interface Scene {
  id: string;
  illustration: string;
  caption: string;
  audio?: string;
  seconds: number;
}

export interface Story {
  pathId: PathId;
  evidenceIds: string[];
  scenes: Scene[];
}

const SCENE_SECONDS = 22;

export const STORIES: Record<PathId, Story> = {
  stage: {
    pathId: 'stage',
    evidenceIds: ['E8'],
    scenes: [
      {
        id: 'stage-1',
        illustration: 'stage-1',
        audio: '/audio/stage-1.mp3',
        caption: 'Your name is called. You stand up.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'stage-2',
        illustration: 'stage-2',
        audio: '/audio/stage-2.mp3',
        caption: 'Every face turns towards you.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'stage-3',
        illustration: 'stage-3',
        audio: '/audio/stage-3.mp3',
        caption: 'The first line you practised is suddenly gone.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'stage-4',
        illustration: 'stage-4',
        audio: '/audio/stage-4.mp3',
        caption: 'Your heart is loud. A few seconds feel very long.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'stage-5',
        illustration: 'stage-5',
        audio: '/audio/stage-5.mp3',
        caption: 'Going blank can happen to people who have prepared.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'stage-6',
        illustration: 'stage-6',
        audio: '/audio/stage-6.mp3',
        caption: "You don't have to be fearless. You can try one small step.",
        seconds: SCENE_SECONDS,
      },
    ],
  },
  ask: {
    pathId: 'ask',
    evidenceIds: ['E8'],
    scenes: [
      {
        id: 'ask-1',
        illustration: 'ask-1',
        audio: '/audio/ask-1.mp3',
        caption: "The teacher finishes. 'Any questions?'",
        seconds: SCENE_SECONDS,
      },
      {
        id: 'ask-2',
        illustration: 'ask-2',
        audio: '/audio/ask-2.mp3',
        caption: 'You have one. You have had it for five minutes.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'ask-3',
        illustration: 'ask-3',
        audio: '/audio/ask-3.mp3',
        caption: 'What if it sounds silly?',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'ask-4',
        illustration: 'ask-4',
        audio: '/audio/ask-4.mp3',
        caption: 'Your hand stays on the desk. The class moves on.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'ask-5',
        illustration: 'ask-5',
        audio: '/audio/ask-5.mp3',
        caption: 'Many students hold questions back.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'ask-6',
        illustration: 'ask-6',
        audio: '/audio/ask-6.mp3',
        caption: 'Today you only need to put the question into words.',
        seconds: SCENE_SECONDS,
      },
    ],
  },
  overthinking: {
    pathId: 'overthinking',
    evidenceIds: ['E8'],
    scenes: [
      {
        id: 'overthinking-1',
        illustration: 'overthinking-1',
        audio: '/audio/overthinking-1.mp3',
        caption: 'The conversation ended hours ago.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'overthinking-2',
        illustration: 'overthinking-2',
        audio: '/audio/overthinking-2.mp3',
        caption: 'In your head, it is still going.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'overthinking-3',
        illustration: 'overthinking-3',
        audio: '/audio/overthinking-3.mp3',
        caption: 'Did I say it wrong? What did they think?',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'overthinking-4',
        illustration: 'overthinking-4',
        audio: '/audio/overthinking-4.mp3',
        caption: 'You replay it again, hoping to feel sure.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'overthinking-5',
        illustration: 'overthinking-5',
        audio: '/audio/overthinking-5.mp3',
        caption: 'The thought can be there without being solved tonight.',
        seconds: SCENE_SECONDS,
      },
      {
        id: 'overthinking-6',
        illustration: 'overthinking-6',
        audio: '/audio/overthinking-6.mp3',
        caption: 'You can set it down for a while and come back.',
        seconds: SCENE_SECONDS,
      },
    ],
  },
};
