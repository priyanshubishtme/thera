export type PathId = 'stage' | 'ask' | 'overthinking';

export interface PathInfo {
  id: PathId;
  title: string;
  description: string;
}

export const PATH_IDS: PathId[] = ['stage', 'ask', 'overthinking'];

export const PATHS: PathInfo[] = [
  {
    id: 'stage',
    title: 'Stage Freeze',
    description: 'Your mind goes blank when all eyes turn to you.',
  },
  {
    id: 'ask',
    title: 'Hesitant to Ask',
    description: 'You have a question, but your hand stays on the desk.',
  },
  {
    id: 'overthinking',
    title: 'Overthinking',
    description: 'You replay conversations long after they end.',
  },
];

export function isPathId(value: string | undefined): value is PathId {
  return value === 'stage' || value === 'ask' || value === 'overthinking';
}

export function getPath(value: string | undefined): PathInfo | undefined {
  return PATHS.find((path) => path.id === value);
}
