import { copy } from '../content/copy.en';

/** Real call links plus the numbers written as text for desktop users. */
export function HelpNumbers({ className = '' }: { className?: string }) {
  return (
    <div className={className}>
      <div className="flex flex-col gap-2">
        <a
          href="tel:14416"
          className="flex min-h-[52px] items-center justify-between gap-3 rounded-2xl bg-peach px-4 py-3 font-medium text-peach-ink transition-colors hover:bg-peach-hover"
        >
          <span>{copy.help.callPrimary}</span>
          <span className="font-heading text-lg font-bold">{copy.help.primaryNumber}</span>
        </a>
        <a
          href="tel:18008914416"
          className="flex min-h-[52px] items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 font-medium text-teal ring-1 ring-teal/20 transition-colors hover:ring-teal/50"
        >
          <span>{copy.help.callSecondary}</span>
          <span className="font-heading text-lg font-bold">{copy.help.secondaryNumber}</span>
        </a>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-neutralink">{copy.help.numbersHint}</p>
      <p className="mt-3 rounded-2xl bg-coral/10 px-4 py-3 text-sm font-medium text-coral">
        {copy.help.emergency}
      </p>
    </div>
  );
}
