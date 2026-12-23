import { beforeEach, describe, expect, it } from 'vitest';
import {
  STORAGE_KEYS,
  hasAgeConfirmed,
  isStorageAvailable,
  readJson,
  readKey,
  removeAllMtData,
  setAgeConfirmed,
  writeJson,
  writeKey,
} from '../src/lib/storage';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../src/lib/settings';

beforeEach(() => {
  window.localStorage.clear();
});

describe('storage', () => {
  it('reports storage as available in the test browser', () => {
    expect(isStorageAvailable()).toBe(true);
  });

  it('writes, reads and removes mt:v1 keys', () => {
    expect(writeKey(STORAGE_KEYS.writing('stage'), 'hello')).toBe(true);
    expect(readKey(STORAGE_KEYS.writing('stage'))).toBe('hello');
    window.localStorage.removeItem(STORAGE_KEYS.writing('stage'));
    expect(readKey(STORAGE_KEYS.writing('stage'))).toBeNull();
  });

  it('refuses keys without the mt:v1 prefix', () => {
    expect(writeKey('other', 'x')).toBe(false);
    expect(readKey('other')).toBeNull();
    expect(window.localStorage.getItem('other')).toBeNull();
  });

  it('removes every mt:v1 key and keeps unrelated keys', () => {
    window.localStorage.setItem('other:key', 'keep');
    writeKey(STORAGE_KEYS.ageOk, 'true');
    writeKey(STORAGE_KEYS.settings, '{"sound":false}');
    writeKey(STORAGE_KEYS.writing('stage'), 'private text');
    writeKey(STORAGE_KEYS.ladder('ask'), '["ask-easy"]');
    writeKey(STORAGE_KEYS.rating('overthinking'), '{"before":5,"after":4}');

    expect(removeAllMtData()).toBe(true);
    expect(window.localStorage.getItem('other:key')).toBe('keep');

    const remaining: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('mt:v1:')) remaining.push(key);
    }
    expect(remaining).toEqual([]);
  });

  it('returns null for corrupted JSON', () => {
    window.localStorage.setItem(STORAGE_KEYS.ladder('stage'), '{not-json');
    const result = readJson<{ id: string }[]>(
      STORAGE_KEYS.ladder('stage'),
      (value): value is { id: string }[] => Array.isArray(value),
    );
    expect(result).toBeNull();
  });

  it('round-trips valid JSON', () => {
    expect(writeJson(STORAGE_KEYS.rating('stage'), { before: 7, after: 6 })).toBe(true);
    const result = readJson<{ before: number; after: number }>(
      STORAGE_KEYS.rating('stage'),
      (value): value is { before: number; after: number } =>
        typeof value === 'object' && value !== null,
    );
    expect(result).toEqual({ before: 7, after: 6 });
  });

  it('stores the age confirmation', () => {
    expect(hasAgeConfirmed()).toBe(false);
    expect(setAgeConfirmed()).toBe(true);
    expect(hasAgeConfirmed()).toBe(true);
    expect(window.localStorage.getItem('mt:v1:age-ok')).toBe('true');
  });
});

describe('settings', () => {
  it('uses default settings when nothing is saved', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
    expect(DEFAULT_SETTINGS).toEqual({ sound: false, captions: true, reduceMotion: false });
  });

  it('falls back to default settings when saved data is corrupted or incomplete', () => {
    window.localStorage.setItem(STORAGE_KEYS.settings, '{not json');
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);

    window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify({ sound: 'yes' }));
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('saves and loads valid settings', () => {
    const next = { sound: true, captions: false, reduceMotion: true };
    expect(saveSettings(next)).toBe(true);
    expect(loadSettings()).toEqual(next);
  });
});
