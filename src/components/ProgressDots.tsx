import { copy } from '../content/copy.en';

export type StepKey = 'story' | 'write' | 'exercise' | 'practice' | 'why';

const STEPS: StepKey[] = ['story', 'write', 'exercise', 'practice', 'why'];

const STEP_LABELS: Record<StepKey, string> = {
  story: copy.steps.story,
  write: copy.steps.write,
  exercise: copy.steps.exercise,
  practice: copy.steps.practice,
  why: copy.steps.why,
};

export function ProgressDots({
  current,
  tone = 'light',
}: {
  current: StepKey;
  tone?: 'light' | 'dark';
}) {
  const index = STEPS.indexOf(current);
  const stepText = copy.steps.stepOf
    .replace('{n}', String(index + 1))
    .replace('{total}', String(STEPS.length))
    .replace('{label}', STEP_LABELS[current]);

  return (
    <div className="flex items-center justify-between gap-3" role="group" aria-label={copy.steps.progressLabel}>
      <p className={`text-xs font-medium ${tone === 'dark' ? 'text-cream/80' : 'text-neutralink'}`}>
        {stepText}
      </p>
      <ol className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
        {STEPS.map((step, i) => (
          <li
            key={step}
            className={[
              'h-2 rounded-full',
              i === index
                ? 'w-6 bg-peach'
                : i < index
                  ? tone === 'dark'
                    ? 'w-2 bg-cream/70'
                    : 'w-2 bg-teal'
                  : tone === 'dark'
                    ? 'w-2 bg-white/25'
                    : 'w-2 bg-teal/20',
            ].join(' ')}
          />
        ))}
      </ol>
    </div>
  );
}
