import { Link, useLocation } from 'react-router-dom';
import { copy } from '../content/copy.en';
import type { PathId } from '../content/paths';

export const activities = ['story', 'write', 'exercise', 'practice', 'why', 'done'] as const;
export type Activity = (typeof activities)[number];

const icons: Record<Activity, string> = {
  story: 'M3 5Q7 3 12 6Q17 3 21 5V20Q17 18 12 21Q7 18 3 20ZM12 6V21',
  write: 'M4 16L16 4Q18 2 20 4T20 8L8 20L3 21ZM14 6L18 10',
  exercise: 'M12 20C6 20 2 16 2 10Q10 10 12 20Q14 10 22 10C22 16 18 20 12 20ZM8 11Q8 7 12 3Q16 7 16 11',
  practice: 'M2 20H9V14H15V8H22M4 10L10 4M5 4H10V9',
  why: 'M9 17C9 14 5 13 5 9A7 7 0 1 1 19 9C19 13 15 14 15 17ZM10 21H14',
  done: 'M5 21V4Q9 2 13 4T21 4V14Q17 16 13 14T5 14',
};

export function ActivityIcon({ step }: { step: Activity }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"
      fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[step]} />
    </svg>
  );
}

export function JourneyNav({ id, dark }: { id: PathId; dark: boolean }) {
  const { pathname } = useLocation();
  const active = pathname.split('/')[3];
  return (
    <nav aria-label={copy.steps.progressLabel} className="mx-auto grid w-full max-w-3xl grid-cols-6 px-1 pb-1.5">
      {activities.map((step, i) => {
        const selected = step === active;
        const style = selected ? dark ? 'bg-peach text-peach-ink' : 'bg-teal text-white'
          : dark ? 'hover:bg-white/10' : 'hover:bg-teal/5';
        const content = <><ActivityIcon step={step} />{copy.steps.short[step]}</>;
        const classes = 'flex min-h-12 items-center justify-center flex-col gap-0.5 rounded-xl text-[11px] font-bold sm:flex-row sm:gap-2 sm:text-sm ' + style;
        return selected ? (
          <span key={step} aria-current="step" className={classes}>
            {content}
            {step !== 'done' && (
              <span className="sr-only">{copy.steps.stepOf.replace('{n}', String(i + 1))
                .replace('{total}', '5').replace('{label}', copy.steps[step])}</span>
            )}
          </span>
        ) : (
          <Link key={step} to={`/path/${id}/${step}`} className={classes}>{content}</Link>
        );
      })}
    </nav>
  );
}
