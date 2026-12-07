import { describe, expect, it } from 'vitest';
import { addDays, formatDateKey, toDateKey, windowDateKeys } from './dates';

describe('dates', () => {
  it('uses the local calendar date rather than UTC', () => {
    expect(toDateKey(new Date(2026, 11, 2, 0, 30))).toBe('2026-12-02');
  });

  it('crosses month, year and DST boundaries by calendar arithmetic', () => {
    expect([addDays('2026-03-01', -1), addDays('2026-12-31', 1), addDays('2026-03-29', 1), addDays('2026-10-25', -1)]).toEqual([
      '2026-02-28',
      '2027-01-01',
      '2026-03-30',
      '2026-10-24',
    ]);
  });

  it('builds an inclusive 14-day window ending today', () => {
    const keys = windowDateKeys('2026-12-02');
    expect([keys.length, keys[0], keys[13]]).toEqual([14, '2026-11-19', '2026-12-02']);
  });

  it('formats dates in Spanish', () => {
    expect(formatDateKey('2026-11-19')).toBe('19 nov 2026');
  });
});
