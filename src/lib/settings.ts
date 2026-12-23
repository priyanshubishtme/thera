import { STORAGE_KEYS, readJson, writeJson } from './storage';

export interface Settings {
  sound: boolean;
  captions: boolean;
  reduceMotion: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  sound: false,
  captions: true,
  reduceMotion: false,
};

function isSettings(value: unknown): value is Settings {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.sound === 'boolean' &&
    typeof record.captions === 'boolean' &&
    typeof record.reduceMotion === 'boolean'
  );
}

/** Reads settings; corrupted or partial data falls back to the defaults. */
export function loadSettings(): Settings {
  const stored = readJson(STORAGE_KEYS.settings, isSettings);
  return stored ?? { ...DEFAULT_SETTINGS };
}

export function saveSettings(settings: Settings): boolean {
  return writeJson(STORAGE_KEYS.settings, settings);
}

export function prefersReducedMotion(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

interface SaveDataNavigator extends Navigator {
  connection?: { saveData?: boolean };
}

/** True when motion should stop: system setting, saved setting, or data saver. */
export function shouldReduceMotion(): boolean {
  if (prefersReducedMotion()) return true;
  try {
    if (typeof navigator !== 'undefined' && (navigator as SaveDataNavigator).connection?.saveData) {
      return true;
    }
  } catch {
    /* navigator unavailable */
  }
  return loadSettings().reduceMotion;
}
