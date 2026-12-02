import { MAX_QUESTIONS } from './content';
import type { ActivityState, ActivityStep, BriefSectionId, BriefState } from './types';

export const ACTIVITY_STEPS: ActivityStep[] = ['concern', 'example', 'question', 'preview'];

export const emptyActivity = (): ActivityState => ({ step: 'concern' });

export const goToStep = (activity: ActivityState, step: ActivityStep): ActivityState => ({ ...activity, step });

export const nextStep = (step: ActivityStep): ActivityStep => ACTIVITY_STEPS[Math.min(ACTIVITY_STEPS.indexOf(step) + 1, ACTIVITY_STEPS.length - 1)];

export const previousStep = (step: ActivityStep): ActivityStep => ACTIVITY_STEPS[Math.max(ACTIVITY_STEPS.indexOf(step) - 1, 0)];

type ChoiceKey = 'concernId' | 'exampleId' | 'questionId';

export const choose = (activity: ActivityState, key: ChoiceKey, value: string | undefined): ActivityState => {
  const next = { ...activity };
  if (value) next[key] = value;
  else delete next[key];
  return next;
};

export const completedSteps = (activity: ActivityState) => ({
  concern: Boolean(activity.concernId),
  example: Boolean(activity.exampleId),
  question: Boolean(activity.questionId),
});

export type AddResult = { brief: BriefState; added: ('focus' | 'question')[]; questionCapReached: boolean };

export const addActivityToBrief = (brief: BriefState, activity: ActivityState): AddResult => {
  const added: AddResult['added'] = [];
  let next: BriefState = { ...brief };
  if (activity.concernId) {
    const focus = { concernId: activity.concernId, ...(activity.exampleId && { exampleId: activity.exampleId }) };
    if (brief.focus?.concernId !== focus.concernId || brief.focus?.exampleId !== focus.exampleId) {
      next = { ...next, focus };
      added.push('focus');
    }
  }
  let questionCapReached = false;
  if (activity.questionId && !brief.questionIds.includes(activity.questionId)) {
    if (brief.questionIds.length >= MAX_QUESTIONS) questionCapReached = true;
    else {
      next = { ...next, questionIds: [...brief.questionIds, activity.questionId] };
      added.push('question');
    }
  }
  return { brief: next, added, questionCapReached };
};

export const toggleQuestion = (brief: BriefState, questionId: string): BriefState => {
  if (brief.questionIds.includes(questionId)) return { ...brief, questionIds: brief.questionIds.filter((id) => id !== questionId) };
  if (brief.questionIds.length >= MAX_QUESTIONS) return brief;
  return { ...brief, questionIds: [...brief.questionIds, questionId] };
};

export const removeFocus = (brief: BriefState): BriefState => {
  const { focus, ...rest } = brief;
  return rest;
};

export const toggleHidden = (brief: BriefState, section: BriefSectionId): BriefState => ({
  ...brief,
  hidden: brief.hidden.includes(section) ? brief.hidden.filter((id) => id !== section) : [...brief.hidden, section],
});
