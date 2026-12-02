import { describe, expect, it } from 'vitest';
import { CARE_CARDS, QUESTIONS } from './content';
import { EVIDENCE_LABELS, LIBRARY_CARDS, LIBRARY_GROUPS } from './library';
import { ALL_QUESTIONS, questionText } from './questions';

const text = (card: (typeof LIBRARY_CARDS)[number]) => [card.title, card.known, card.howToRecord, card.question.text].join(' ');

describe('evidence library content', () => {
  it('uses unique, stable, versioned IDs that do not collide with other content', () => {
    const ids = [...LIBRARY_CARDS.map((card) => card.id), ...CARE_CARDS.map((card) => card.claimId)];
    const questionIds = ALL_QUESTIONS.map((question) => question.id);
    expect([
      new Set(ids).size === ids.length,
      new Set(questionIds).size === questionIds.length,
      LIBRARY_CARDS.every((card) => /^lib\.[a-z-]+\.v\d+$/.test(card.id) && card.question.id.startsWith('lib.q.')),
    ]).toEqual([true, true, true]);
  });

  it('covers every initial group and keeps every record reviewable', () => {
    expect([
      Object.keys(LIBRARY_GROUPS).every((group) => LIBRARY_CARDS.some((card) => card.group === group)),
      LIBRARY_CARDS.every((card) => card.label in EVIDENCE_LABELS),
      LIBRARY_CARDS.every((card) => card.sources.length > 0 && card.sources.every((source) => source.url.startsWith('https://'))),
      LIBRARY_CARDS.every((card) => card.status === 'draft-internal' && card.reviewer === null && card.reviewDate === null),
    ]).toEqual([true, true, true, true]);
  });

  it('keeps hormone-balancing, cure and treatment-instruction claims out', () => {
    const offending = LIBRARY_CARDS.filter((card) =>
      /equilibr\w* hormonal|equilibrar|\bcura\b|\bcurar\b|\btoma\b|empieza a tomar|deja de tomar|dosis|nivel(es)? hormonal(es)? (bajo|alto)/i.test(text(card)),
    ).map((card) => card.id);
    expect(offending).toEqual([]);
  });

  it('never labels an uncertain experience as caused by menopause', () => {
    const offending = LIBRARY_CARDS.filter((card) => card.label === 'uncertain' && /(es|son) (un )?(síntoma|signo) de la menopausia|causad\w por/i.test(text(card))).map(
      (card) => card.id,
    );
    expect(offending).toEqual([]);
  });

  it('resolves library questions alongside the core question bank', () => {
    expect([questionText('lib.q.urinary'), questionText(QUESTIONS[0].id), questionText('unknown.id')]).toEqual([
      'He notado cambios al orinar. ¿Qué puede estar pasando?',
      QUESTIONS[0].text,
      'unknown.id',
    ]);
  });
});
