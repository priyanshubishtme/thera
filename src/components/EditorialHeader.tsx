interface EditorialHeaderProps {
  eyebrow: string;
  title: string;
  lead?: string;
}

/** Notched headline panel with soft floating shapes, used on editorial pages. */
export function EditorialHeader({ eyebrow, title, lead }: EditorialHeaderProps) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="float-slow pointer-events-none absolute -left-6 -top-8 h-28 w-28 rounded-full bg-peach/30 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="float-slower pointer-events-none absolute -right-4 top-12 h-20 w-20 rounded-full bg-teal/10 blur-xl"
      />

      <div className="relative overflow-hidden rounded-card-lg border border-teal/10 bg-white p-6 shadow-soft sm:p-8">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-bl-[32px] bg-cream"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-1.5 top-1.5 h-3 w-3 rounded-full bg-peach"
        />
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">{eyebrow}</p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold leading-tight text-teal sm:text-4xl">
          {title}
        </h1>
        {lead && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutralink sm:text-base">
            {lead}
          </p>
        )}
      </div>
    </div>
  );
}
