import { describe, expect, it } from 'vitest';
import { normalize } from './storage';

describe('normalize', () => {
  it('keeps new entries, maps the old English labels and drops anything unreadable', () => {
    expect(
      normalize([
        { weather: 'stormy', note: 'cansada', date: 'lunes, 7 de diciembre' },
        { weather: 'Low battery', note: 'old', date: '31/10/2026' },
        { weather: 'Rainy', note: 'x', date: '' },
        null,
        { weather: 'Foggy' },
      ]),
    ).toEqual([
      { weather: 'stormy', note: 'cansada', date: 'lunes, 7 de diciembre' },
      { weather: 'low', note: 'old', date: '31/10/2026' },
      { weather: 'foggy', note: '', date: '' },
    ]);
  });

  it('returns an empty list for anything that is not a list', () => {
    expect(normalize({ weather: 'sunny' })).toEqual([]);
  });
});
