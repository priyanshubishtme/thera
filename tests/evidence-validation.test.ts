import { describe, expect, it } from 'vitest';
// @ts-expect-error - plain JS script module without a type declaration file
import { validateEvidence } from '../scripts/validate-evidence.mjs';

const records = [
  {
    id: 'E1',
    status: 'checked',
    url: 'https://example.org/a',
    reviewer: 'Reviewer',
    dateChecked: '2026-12-01',
  },
  { id: 'E2', status: 'unchecked', url: 'https://example.org/b', reviewer: null, dateChecked: null },
  { id: 'E8', status: 'no-study', url: null, reviewer: null, dateChecked: null },
];

describe('evidence validation script', () => {
  it('passes when checked records are complete and every reference exists', () => {
    expect(validateEvidence(records, ['E1', 'E8'], { allowUnchecked: false })).toEqual([]);
  });

  it('fails when a checked record lacks a URL, reviewer or date', () => {
    const broken = [{ ...records[0], url: null, reviewer: null, dateChecked: null }];
    const errors = validateEvidence(broken, ['E1'], { allowUnchecked: false }).join('\n');
    expect(errors).toMatch(/needs a URL/);
    expect(errors).toMatch(/needs a reviewer/);
    expect(errors).toMatch(/needs a date checked/);
  });

  it('fails when a record used on screen is still unchecked in production', () => {
    expect(validateEvidence(records, ['E2'], { allowUnchecked: false }).join('\n')).toMatch(
      /still unchecked/,
    );
    expect(validateEvidence(records, ['E2'], { allowUnchecked: true })).toEqual([]);
  });

  it('fails when an id does not exist or is duplicated', () => {
    const errors = validateEvidence([...records, records[0]], ['E99'], {
      allowUnchecked: true,
    }).join('\n');
    expect(errors).toMatch(/Missing evidence record referenced: E99/);
    expect(errors).toMatch(/Duplicate evidence id: E1/);
  });

  it('fails on an unknown status or a bad URL', () => {
    const errors = validateEvidence(
      [{ id: 'E3', status: 'maybe', url: 'ftp://example.org' }],
      ['E3'],
      { allowUnchecked: true },
    ).join('\n');
    expect(errors).toMatch(/unknown status/);
    expect(errors).toMatch(/URL must start with/);
  });
});
