import { beforeEach, describe, expect, it } from 'vitest';
import {
  WRITING_MAX,
  clearWriting,
  loadLadderTicks,
  loadRating,
  loadWriting,
  saveLadderTicks,
  saveRatingAfter,
  saveRatingBefore,
  saveWriting,
} from '../src/lib/progress';
import { STORAGE_KEYS } from '../src/lib/storage';

beforeEach(() => {
  window.localStorage.clear();
});

describe('private writing storage', () => {
  it('saves and loads text per path', () => {
    expect(loadWriting('stage')).toBe('');
    expect(saveWriting('stage', 'my sentence')).toBe(true);
    expect(saveWriting('ask', 'my question')).toBe(true);
    expect(loadWriting('stage')).toBe('my sentence');
    expect(loadWriting('ask')).toBe('my question');
    expect(loadWriting('overthinking')).toBe('');
  });

  it('caps saved text at 1000 characters', () => {
    const longText = 'a'.repeat(WRITING_MAX + 50);
    saveWriting('stage', longText);
    expect(loadWriting('stage')).toHaveLength(WRITING_MAX);
    expect(window.localStorage.getItem(STORAGE_KEYS.writing('stage'))).toHaveLength(WRITING_MAX);
  });

  it('clears only the chosen path', () => {
    saveWriting('stage', 'one');
    saveWriting('ask', 'two');
    clearWriting('stage');
    expect(loadWriting('stage')).toBe('');
    expect(loadWriting('ask')).toBe('two');
  });
});

describe('ladder ticks', () => {
  it('saves unique step ids per path', () => {
    expect(saveLadderTicks('ask', ['ask-easy', 'ask-easy', 'ask-bold'])).toBe(true);
    expect(loadLadderTicks('ask')).toEqual(['ask-easy', 'ask-bold']);
    expect(loadLadderTicks('stage')).toEqual([]);
  });

  it('ignores corrupted saved data', () => {
    window.localStorage.setItem(STORAGE_KEYS.ladder('stage'), '{broken');
    expect(loadLadderTicks('stage')).toEqual([]);
    window.localStorage.setItem(STORAGE_KEYS.ladder('stage'), JSON.stringify([1, 2]));
    expect(loadLadderTicks('stage')).toEqual([]);
  });
});

describe('ratings', () => {
  it('does not compare a new before rating with a previous after rating', () => {
    saveRatingAfter('stage', 2);
    saveRatingBefore('stage', 8);
    expect(loadRating('stage')).toEqual({ before: 8 });
  });

  it('saves before and after without overwriting each other', () => {
    saveRatingBefore('stage', 7);
    saveRatingAfter('stage', 6);
    expect(loadRating('stage')).toEqual({ before: 7, after: 6 });
  });

  it('rejects out-of-range or corrupted values', () => {
    window.localStorage.setItem(STORAGE_KEYS.rating('ask'), JSON.stringify({ before: 11 }));
    expect(loadRating('ask')).toEqual({});
    window.localStorage.setItem(STORAGE_KEYS.rating('ask'), 'broken');
    expect(loadRating('ask')).toEqual({});
  });
});
