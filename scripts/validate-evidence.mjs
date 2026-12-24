/**
 * Build-time evidence check.
 *
 * Fails when:
 * - a story, exercise, optional card, breathing card, ladder or why section
 *   points to an evidence id that does not exist,
 * - a checked record has no URL, reviewer or date checked,
 * - duplicate evidence ids exist,
 * - a record used on screen is still `unchecked` (production builds only;
 *   pass --allow-unchecked for preview builds).
 */
import { pathToFileURL } from 'node:url';

const STATUSES = new Set(['checked', 'unchecked', 'no-study']);

export function validateEvidence(records, references, options = {}) {
  const { allowUnchecked = false } = options;
  const errors = [];
  const ids = new Set();

  for (const record of records) {
    if (!record || typeof record.id !== 'string' || record.id.length === 0) {
      errors.push('Evidence record is missing an id');
      continue;
    }
    if (ids.has(record.id)) {
      errors.push(`Duplicate evidence id: ${record.id}`);
    }
    ids.add(record.id);

    if (!STATUSES.has(record.status)) {
      errors.push(`${record.id}: unknown status "${String(record.status)}"`);
    }

    if (record.status === 'checked') {
      if (!record.url) errors.push(`${record.id}: checked record needs a URL`);
      if (!record.reviewer) errors.push(`${record.id}: checked record needs a reviewer`);
      if (!record.dateChecked) errors.push(`${record.id}: checked record needs a date checked`);
    }

    if (record.url && !/^https?:\/\//.test(record.url)) {
      errors.push(`${record.id}: URL must start with http:// or https://`);
    }
    for (const extra of record.extraLinks ?? []) {
      if (!extra?.url || !/^https?:\/\//.test(extra.url)) {
        errors.push(`${record.id}: extra link needs a valid URL`);
      }
    }
  }

  for (const ref of references) {
    if (!ids.has(ref)) {
      errors.push(`Missing evidence record referenced: ${ref}`);
    }
  }

  if (!allowUnchecked) {
    const used = new Set(references);
    for (const record of records) {
      if (record && used.has(record.id) && record.status === 'unchecked') {
        errors.push(`${record.id}: record used on screen is still unchecked`);
      }
    }
  }

  return errors;
}

export async function collectReferences() {
  const [{ STORIES }, { EXERCISES, BREATHING, WRITING_EVIDENCE, CALMING_EVIDENCE }, { LADDERS }, { copy }] = await Promise.all([
    import('../src/content/stories.ts'),
    import('../src/content/exercises.ts'),
    import('../src/content/ladders.ts'),
    import('../src/content/copy.en.ts'),
  ]);

  const references = [];
  for (const story of Object.values(STORIES)) {
    references.push(...story.evidenceIds);
  }
  for (const exercise of Object.values(EXERCISES)) {
    references.push(...exercise.evidenceIds);
    if (exercise.optional) references.push(...exercise.optional.evidenceIds);
  }
  references.push(...BREATHING.evidenceIds, ...WRITING_EVIDENCE, ...CALMING_EVIDENCE.colour, ...CALMING_EVIDENCE.notice);
  for (const ladder of Object.values(LADDERS)) {
    references.push(...ladder.evidenceIds);
  }
  for (const why of Object.values(copy.why.byPath)) {
    references.push(...why.evidenceIds);
  }
  return references;
}

async function main() {
  const allowUnchecked = process.argv.includes('--allow-unchecked');
  const [{ EVIDENCE }, references] = await Promise.all([
    import('../src/content/evidence.ts'),
    collectReferences(),
  ]);
  const errors = validateEvidence(EVIDENCE, references, { allowUnchecked });

  if (errors.length > 0) {
    for (const error of errors) console.error(`Evidence error: ${error}`);
    process.exit(1);
  }

  const unchecked = EVIDENCE.filter((record) => record.status === 'unchecked').length;
  console.log(
    `Evidence check passed: ${EVIDENCE.length} records, ${references.length} references` +
      (allowUnchecked ? ` (preview build, ${unchecked} records still unchecked)` : ''),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
