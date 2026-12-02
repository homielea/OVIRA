import { addDays } from './dates';
import { emptyData } from './storage';
import type { CheckInAnswers, CheckInEntry, ConsultaData } from './types';

const entry = (todayKey: string, daysAgo: number, answers: CheckInAnswers): CheckInEntry => {
  const dateKey = addDays(todayKey, -daysAgo);
  return { id: `synthetic-${dateKey}`, dateKey, createdAt: `${dateKey}T20:00:00.000Z`, updatedAt: `${dateKey}T20:00:00.000Z`, ...answers };
};

const withEntries = (todayKey: string, rows: [number, CheckInAnswers][], extra: Partial<ConsultaData> = {}): ConsultaData => ({
  ...emptyData(),
  ...extra,
  entries: rows.map(([daysAgo, answers]) => entry(todayKey, daysAgo, answers)),
});

export const FIXTURES = {
  baseline: (todayKey: string) =>
    withEntries(todayKey, [
      [12, { mood: 'none', sleep: 'none', interference: 'none', bleeding: 'unknown' }],
      [9, { mood: 'moderate', sleep: 'moderate', interference: 'mild', anxiety: 'mild', bleeding: 'unknown' }],
      [6, { mood: 'mild', sleep: 'severe', interference: 'none', vasomotor: 'mild', bleeding: 'unknown' }],
      [3, { mood: 'none', sleep: 'none', anxiety: 'none', bleeding: 'unknown' }],
      [1, { mood: 'moderate', sleep: 'moderate', interference: 'moderate', bleeding: 'unknown' }],
    ]),
  priorDepression: (todayKey: string) =>
    withEntries(todayKey, [[2, { mood: 'moderate', anxiety: 'moderate' }], [0, { mood: 'severe', interference: 'moderate' }]], { depressionHistory: 'yes' }),
  firstTimeSymptoms: (todayKey: string) => withEntries(todayKey, [[0, { mood: 'mild', anxiety: 'unsure' }]], { depressionHistory: 'no' }),
  lowMoodWithoutHotFlashes: (todayKey: string) =>
    withEntries(todayKey, [
      [10, { mood: 'moderate', vasomotor: 'none' }],
      [5, { mood: 'moderate', vasomotor: 'none' }],
      [0, { mood: 'severe', vasomotor: 'none' }],
    ]),
  sleepWithoutLowMood: (todayKey: string) =>
    withEntries(todayKey, [
      [4, { sleep: 'severe', mood: 'none', vasomotor: 'moderate' }],
      [0, { sleep: 'moderate', mood: 'none' }],
    ]),
  treatmentChange: (todayKey: string) =>
    withEntries(todayKey, [
      [7, { mood: 'moderate', treatmentChange: { answer: 'yes', date: addDays(todayKey, -8), kind: 'mht' } }],
      [0, { mood: 'mild', treatmentChange: { answer: 'no' } }],
    ]),
  unknownStage: (todayKey: string) => withEntries(todayKey, [[0, { mood: 'unsure', bleeding: 'unknown' }]], { depressionHistory: 'unsure' }),
  absentBleedingAfterSurgeryOrContraception: (todayKey: string) =>
    withEntries(todayKey, [[3, { bleeding: 'absent', sleep: 'mild' }], [0, { bleeding: 'absent', treatmentChange: { answer: 'yes', kind: 'hormonal-contraception' } }]]),
  postmenopause: (todayKey: string) => withEntries(todayKey, [[0, { bleeding: 'heavy-unusual', mood: 'none', vasomotor: 'mild' }]]),
  withheldEverything: (todayKey: string) => withEntries(todayKey, [[0, { mood: 'withheld', bleeding: 'withheld', anxiety: 'unsure' }]], { depressionHistory: 'withheld' }),
} satisfies Record<string, (todayKey: string) => ConsultaData>;
