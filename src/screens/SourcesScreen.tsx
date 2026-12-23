import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Button, buttonClasses } from '../components/Button';
import { Header } from '../components/Header';
import { copy } from '../content/copy.en';
import { EVIDENCE } from '../content/evidence';
import type { EvidenceStatus } from '../content/evidence';
import { getPath, PATH_IDS } from '../content/paths';
import type { PathId } from '../content/paths';

type PathFilter = 'all' | PathId;
type StatusFilter = 'all' | EvidenceStatus;

const STATUS_TEXT: Record<EvidenceStatus, string> = {
  checked: copy.sourcesPage.statusChecked,
  unchecked: copy.sourcesPage.statusUnchecked,
  'no-study': copy.sourcesPage.statusNoStudy,
};

const STATUS_CLASS: Record<EvidenceStatus, string> = {
  checked: 'bg-saved/10 text-saved border-saved/30',
  unchecked: 'bg-[#FDF3E7] text-accent border-accent/30',
  'no-study': 'bg-cream text-neutralink border-teal/15',
};

function pathTitles(ids: PathId[]): string {
  return ids
    .map((id) => getPath(id)?.title ?? id)
    .join(', ');
}

export function SourcesScreen() {
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [pathFilter, setPathFilter] = useState<PathFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  useEffect(() => {
    const id = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (!id) return;
    const element = document.getElementById(id);
    if (!element) return;
    if (typeof element.scrollIntoView === 'function') {
      element.scrollIntoView({ block: 'start' });
    }
    element.focus({ preventScroll: true });
  }, [location.hash]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return EVIDENCE.filter((record) => {
      if (pathFilter !== 'all' && !record.paths.includes(pathFilter)) return false;
      if (statusFilter !== 'all' && record.status !== statusFilter) return false;
      if (!needle) return true;
      const pathText = [record.paths.join(' '), pathTitles(record.paths)].join(' ').toLowerCase();
      return (
        record.activity.toLowerCase().includes(needle) ||
        record.finding.toLowerCase().includes(needle) ||
        pathText.includes(needle)
      );
    });
  }, [query, pathFilter, statusFilter]);

  const hasFilters = query.trim() !== '' || pathFilter !== 'all' || statusFilter !== 'all';

  const clearFilters = () => {
    setQuery('');
    setPathFilter('all');
    setStatusFilter('all');
  };

  return (
    <>
      <Header backTo="history" />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-3xl flex-1 px-4 pb-12 pt-4 focus:outline-none"
      >
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">Evidence</p>
        <h1 className="mt-1.5 font-display text-4xl leading-tight text-teal sm:text-5xl">
          {copy.sourcesPage.heading}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutralink">
          {copy.sourcesPage.note}
        </p>

        <div className="mt-6 rounded-card-lg border border-teal/10 bg-white p-4 shadow-soft sm:p-5">
          <label htmlFor="sources-search" className="block text-sm font-bold text-teal">
            {copy.sourcesPage.searchLabel}
          </label>
          <input
            id="sources-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.sourcesPage.searchPlaceholder}
            className="mt-2 min-h-[48px] w-full rounded-2xl border border-teal/20 bg-cream px-4 text-base text-teal placeholder:text-neutralink/70 focus:border-teal"
          />

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="sources-path" className="block text-sm font-bold text-teal">
                {copy.sourcesPage.pathLabel}
              </label>
              <select
                id="sources-path"
                value={pathFilter}
                onChange={(event) => setPathFilter(event.target.value as PathFilter)}
                className="mt-2 min-h-[48px] w-full rounded-2xl border border-teal/20 bg-cream px-3 text-base text-teal focus:border-teal"
              >
                <option value="all">{copy.sourcesPage.allPaths}</option>
                {PATH_IDS.map((id) => (
                  <option key={id} value={id}>
                    {getPath(id)?.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sources-status" className="block text-sm font-bold text-teal">
                {copy.sourcesPage.statusLabel}
              </label>
              <select
                id="sources-status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
                className="mt-2 min-h-[48px] w-full rounded-2xl border border-teal/20 bg-cream px-3 text-base text-teal focus:border-teal"
              >
                <option value="all">{copy.sourcesPage.allStatuses}</option>
                <option value="checked">{copy.sourcesPage.statusChecked}</option>
                <option value="unchecked">{copy.sourcesPage.statusUnchecked}</option>
                <option value="no-study">{copy.sourcesPage.statusNoStudy}</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-neutralink">
            <p role="status">
              {copy.sourcesPage.showing
                .replace('{shown}', String(filtered.length))
                .replace('{total}', String(EVIDENCE.length))}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-teal"
              >
                {copy.sourcesPage.clear}
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-6 rounded-card-lg border border-teal/10 bg-white p-6 text-center shadow-soft">
            <p className="text-base text-neutralink">{copy.sourcesPage.empty}</p>
            <Button variant="secondary" onClick={clearFilters} className="mt-4">
              {copy.sourcesPage.clear}
            </Button>
          </div>
        ) : (
          <ul className="mt-6 flex flex-col gap-4">
            {filtered.map((record) => (
              <li key={record.id}>
                <article
                  id={record.id}
                  tabIndex={-1}
                  aria-labelledby={`${record.id}-title`}
                  className="scroll-mt-4 rounded-card-lg border border-teal/10 bg-white p-5 shadow-soft transition-transform duration-200 focus:outline-none focus-visible:rotate-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
                        {record.id}
                      </p>
                      <h2
                        id={`${record.id}-title`}
                        className="mt-1 font-heading text-xl font-bold leading-snug text-teal"
                      >
                        {record.activity}
                      </h2>
                    </div>
                    <span
                      className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${STATUS_CLASS[record.status]}`}
                    >
                      {STATUS_TEXT[record.status]}
                    </span>
                  </div>

                  <dl className="mt-4 flex flex-col gap-2.5 text-sm leading-relaxed">
                    <div>
                      <dt className="font-bold text-teal">{copy.sourcesPage.foundLabel}</dt>
                      <dd className="text-neutralink">{record.finding}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-teal">{copy.sourcesPage.limitLabel}</dt>
                      <dd className="text-neutralink">{record.limit}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-teal">{copy.sourcesPage.sampleLabel}</dt>
                      <dd className="text-neutralink">{record.sample}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-teal">{copy.sourcesPage.pathsLabel}</dt>
                      <dd className="text-neutralink">{pathTitles(record.paths)}</dd>
                    </div>
                    <div>
                      <dt className="font-bold text-teal">{copy.sourcesPage.dateLabel}</dt>
                      <dd className="text-neutralink">
                        {record.dateChecked ?? copy.sourcesPage.notChecked}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-teal">{copy.sourcesPage.reviewerLabel}</dt>
                      <dd className="text-neutralink">
                        {record.reviewer ?? copy.sourcesPage.notAssigned}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 border-t border-teal/10 pt-3">
                    {record.url ? (
                      <ul className="flex flex-col">
                        {[
                          { linkTitle: record.linkTitle, url: record.url },
                          ...(record.extraLinks ?? []),
                        ].map((link) => (
                          <li key={link.url}>
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-teal underline underline-offset-4 hover:text-teal-deep"
                            >
                              {link.linkTitle}
                              <span aria-hidden="true">↗</span>
                              <span className="sr-only"> ({copy.sourcesPage.opensNewTab})</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="py-2 text-sm text-neutralink">{copy.sourcesPage.noLink}</p>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-8">
          <a href="#main" className={buttonClasses('ghost', 'text-sm')}>
            {copy.sourcesPage.backToTop}
          </a>
        </p>
      </main>
    </>
  );
}
