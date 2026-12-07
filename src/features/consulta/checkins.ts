import type { CheckInAnswers, CheckInEntry, ScaleFieldId } from './types';

export const SCALE_FIELDS: ScaleFieldId[] = ['mood', 'anxiety', 'interference', 'sleep', 'vasomotor'];

const answered = (value: string | undefined) => value !== undefined && value !== 'withheld';

export const hasAnsweredSymptom = (answers: CheckInAnswers) =>
  SCALE_FIELDS.some((field) => answered(answers[field])) || answered(answers.bleeding);

export const cleanAnswers = (answers: CheckInAnswers): CheckInAnswers => {
  const cleaned: CheckInAnswers = {};
  SCALE_FIELDS.forEach((field) => {
    if (answers[field] !== undefined) cleaned[field] = answers[field];
  });
  if (answers.bleeding !== undefined) cleaned.bleeding = answers.bleeding;
  const change = answers.treatmentChange;
  if (change?.answer) {
    cleaned.treatmentChange =
      change.answer === 'yes'
        ? { answer: 'yes', ...(change.date && { date: change.date }), ...(change.kind && { kind: change.kind }) }
        : { answer: change.answer };
  }
  return cleaned;
};

export const upsertEntry = (
  entries: CheckInEntry[],
  dateKey: string,
  answers: CheckInAnswers,
  now: string,
  createId: () => string,
): CheckInEntry[] => {
  const existing = entries.find((entry) => entry.dateKey === dateKey);
  const entry: CheckInEntry = {
    ...cleanAnswers(answers),
    id: existing?.id ?? createId(),
    dateKey,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  return [...entries.filter((item) => item.dateKey !== dateKey), entry].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
};

export const removeEntry = (entries: CheckInEntry[], id: string) => entries.filter((entry) => entry.id !== id);
