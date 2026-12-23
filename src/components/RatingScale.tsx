import { useId } from 'react';

interface RatingScaleProps {
  label: string;
  hint: string;
  value: number | null;
  onChange: (value: number) => void;
}

const VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** 0 to 10 rating using native radio inputs, so arrow keys work. */
export function RatingScale({ label, hint, value, onChange }: RatingScaleProps) {
  const name = useId();

  return (
    <fieldset className="rounded-card border border-teal/10 bg-white p-5 shadow-soft">
      <legend className="sr-only">{label}</legend>
      <p aria-hidden="true" className="font-heading text-lg font-bold leading-snug text-teal">
        {label}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-neutralink">{hint}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {VALUES.map((n) => (
          <label key={n} className="relative">
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="peer sr-only"
            />
            <span className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-teal/20 bg-cream text-sm font-medium text-teal transition-colors hover:border-teal/50 peer-checked:border-peach peer-checked:bg-peach peer-checked:font-bold peer-checked:text-peach-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal">
              {n}
            </span>
          </label>
        ))}
      </div>
      {value !== null && (
        <p className="mt-3 text-sm font-medium text-saved" role="status">
          {value}
        </p>
      )}
    </fieldset>
  );
}
