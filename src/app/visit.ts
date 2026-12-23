import { useLayoutEffect, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import type { NarrationVoice } from '../content/stories';

interface Visit {
  scene: number;
  elapsed: number;
  voice: NarrationVoice;
  followVoice: boolean;
  steps: string[];
  breathingSeconds: number;
}

export type Visits = Map<string, Partial<Visit>>;

export function useVisits() {
  return useOutletContext<Visits>();
}

/** Keep only non-text activity state, scoped to this tab and history entry. */
export function useVisitState<K extends keyof Visit>(field: K, initial: Visit[K]) {
  const visits = useVisits();
  const { key } = useLocation();
  const [value, setValue] = useState<Visit[K]>(() => visits.get(key)?.[field] ?? initial);

  useLayoutEffect(() => {
    visits.set(key, { ...visits.get(key), [field]: value });
    if (visits.size > 50) visits.delete(visits.keys().next().value!);
  }, [visits, key, field, value]);

  return [value, setValue] as const;
}
