import { describe, expect, it } from 'vitest';
import { addActivityToBrief, choose, completedSteps, emptyActivity, nextStep, previousStep, toggleHidden, toggleQuestion } from './activity';
import type { BriefState } from './types';

const emptyBrief = (): BriefState => ({ questionIds: [], hidden: [] });

describe('Prepara tu próxima consulta', () => {
  it('moves between steps without leaving the sequence', () => {
    expect([nextStep('concern'), nextStep('preview'), previousStep('concern'), previousStep('question')]).toEqual([
      'example',
      'preview',
      'concern',
      'example',
    ]);
  });

  it('marks steps complete only when a choice exists and lets the user undo it', () => {
    const chosen = choose(choose(emptyActivity(), 'concernId', 'c.mood'), 'questionId', 'q.timing');
    const undone = choose(chosen, 'concernId', undefined);
    expect([completedSteps(chosen), completedSteps(undone)]).toEqual([
      { concern: true, example: false, question: true },
      { concern: false, example: false, question: true },
    ]);
  });

  it('adds choices to the brief once', () => {
    const activity = { step: 'preview' as const, concernId: 'c.sleep', exampleId: 'e.work', questionId: 'q.sleep' };
    const first = addActivityToBrief(emptyBrief(), activity);
    const second = addActivityToBrief(first.brief, activity);
    expect([first, second]).toEqual([
      {
        brief: { questionIds: ['q.sleep'], hidden: [], focus: { concernId: 'c.sleep', exampleId: 'e.work' } },
        added: ['focus', 'question'],
        questionCapReached: false,
      },
      { brief: first.brief, added: [], questionCapReached: false },
    ]);
  });

  it('respects the three-question cap', () => {
    const brief = { questionIds: ['q.timing', 'q.sleep', 'q.bleeding'], hidden: [] };
    const result = addActivityToBrief(brief, { step: 'preview', concernId: 'c.mood', questionId: 'q.perimenopause-factor' });
    expect([result.brief.questionIds, result.questionCapReached, toggleQuestion(brief, 'q.menopause-cbt')]).toEqual([
      ['q.timing', 'q.sleep', 'q.bleeding'],
      true,
      brief,
    ]);
  });

  it('toggles questions and hidden sections', () => {
    const withQuestion = toggleQuestion(emptyBrief(), 'q.timing');
    expect([withQuestion.questionIds, toggleQuestion(withQuestion, 'q.timing').questionIds, toggleHidden(toggleHidden(emptyBrief(), 'history'), 'history').hidden]).toEqual([
      ['q.timing'],
      [],
      [],
    ]);
  });
});
