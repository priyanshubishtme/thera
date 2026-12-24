import { useLayoutEffect, useState } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import type { NarrationVoice } from '../content/stories';
import { getPath } from '../content/paths';
import { activities, type Activity } from '../components/JourneyNav';

interface Visit {
  scene: number;
  position: number;
  elapsed: number;
  voice: NarrationVoice;
  followVoice: boolean;
  steps: string[];
  colours: string[];
  noticed: number;
  breathingSeconds: number;
  plannedStep: string;
  last: Activity;
}

export type Visits = Map<string, Partial<Visit>>;

export function useVisits() {
  return useOutletContext<Visits>();
}

// A journey lives in this tab only. All links into a path share the same
// checkpoint, including the step bar, overview and home resume shortcut.
export function useCurrentJourney() {
  const visits = useVisits();
  const { pathname } = useLocation();
  const [, , id, step] = pathname.split('/');
  useLayoutEffect(() => {
    const path = getPath(id);
    const last = activities.find((item) => item === step);
    if (!path || !last) return;
    const checkpoint = visits.get(id);
    visits.delete(id);
    visits.set(id, { ...checkpoint, last });
  }, [id, step, visits]);
}

export function useVisitState<K extends keyof Visit>(field: K, initial: Visit[K]) {
  const visits = useVisits();
  const id = useLocation().pathname.split('/')[2];
  const [value, setValue] = useState<Visit[K]>(() => visits.get(id)?.[field] ?? initial);

  useLayoutEffect(() => {
    if (getPath(id)) visits.set(id, { ...visits.get(id), [field]: value });
  }, [visits, id, field, value]);

  return [value, setValue] as const;
}
