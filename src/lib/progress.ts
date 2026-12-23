import type { PathId } from '../content/paths';
import { STORAGE_KEYS, readJson, readKey, removeKey, writeJson, writeKey } from './storage';

export const WRITING_MAX = 1000;

export interface Rating {
  before?: number;
  after?: number;
}

function isValidRating(value: unknown): value is Rating {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  const validNumber = (n: unknown) =>
    n === undefined || (typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 10);
  return validNumber(record.before) && validNumber(record.after);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

export function loadWriting(pathId: PathId): string {
  const raw = readKey(STORAGE_KEYS.writing(pathId));
  return raw ? raw.slice(0, WRITING_MAX) : '';
}

export function saveWriting(pathId: PathId, text: string): boolean {
  return writeKey(STORAGE_KEYS.writing(pathId), text.slice(0, WRITING_MAX));
}

export function clearWriting(pathId: PathId): void {
  removeKey(STORAGE_KEYS.writing(pathId));
}

export function loadLadderTicks(pathId: PathId): string[] {
  return readJson(STORAGE_KEYS.ladder(pathId), isStringArray) ?? [];
}

export function saveLadderTicks(pathId: PathId, stepIds: string[]): boolean {
  return writeJson(STORAGE_KEYS.ladder(pathId), Array.from(new Set(stepIds)));
}

export function loadRating(pathId: PathId): Rating {
  return readJson(STORAGE_KEYS.rating(pathId), isValidRating) ?? {};
}

export function saveRating(pathId: PathId, rating: Rating): boolean {
  return writeJson(STORAGE_KEYS.rating(pathId), rating);
}

export function saveRatingBefore(pathId: PathId, value: number): boolean {
  return saveRating(pathId, { ...loadRating(pathId), before: value });
}

export function saveRatingAfter(pathId: PathId, value: number): boolean {
  return saveRating(pathId, { ...loadRating(pathId), after: value });
}
