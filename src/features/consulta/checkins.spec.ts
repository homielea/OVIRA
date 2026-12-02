import { describe, expect, it } from 'vitest';
import { hasAnsweredSymptom, removeEntry, upsertEntry } from './checkins';

describe('check-in validation', () => {
  it('requires at least one answered symptom field', () => {
    expect([
      hasAnsweredSymptom({}),
      hasAnsweredSymptom({ mood: 'withheld', bleeding: 'withheld' }),
      hasAnsweredSymptom({ treatmentChange: { answer: 'yes' } }),
      hasAnsweredSymptom({ mood: 'none' }),
      hasAnsweredSymptom({ anxiety: 'unsure' }),
      hasAnsweredSymptom({ bleeding: 'untracked' }),
    ]).toEqual([false, false, false, true, true, true]);
  });
});

describe('upsertEntry', () => {
  const ids = () => {
    let next = 0;
    return () => `id-${++next}`;
  };

  it('keeps one entry per local date and preserves identity on edit', () => {
    const createId = ids();
    const first = upsertEntry([], '2026-12-01', { mood: 'mild' }, 't1', createId);
    const second = upsertEntry(first, '2026-11-30', { sleep: 'none' }, 't2', createId);
    const edited = upsertEntry(second, '2026-12-01', { mood: 'severe', treatmentChange: { answer: 'no', date: '2026-12-01' } }, 't3', createId);

    expect(edited).toEqual([
      { id: 'id-2', dateKey: '2026-11-30', sleep: 'none', createdAt: 't2', updatedAt: 't2' },
      { id: 'id-1', dateKey: '2026-12-01', mood: 'severe', treatmentChange: { answer: 'no' }, createdAt: 't1', updatedAt: 't3' },
    ]);
  });

  it('removes entries by id', () => {
    const entries = upsertEntry([], '2026-12-01', { mood: 'mild' }, 't1', () => 'a');
    expect(removeEntry(entries, 'a')).toEqual([]);
  });
});
