export type Level = 'none' | 'mild' | 'moderate' | 'severe';
export type NotSure = 'unsure';
export type Withheld = 'withheld';

export type ScaleAnswer = Level | NotSure | Withheld;

export type BleedingState =
  | 'regular'
  | 'irregular'
  | 'heavy-unusual'
  | 'absent'
  | 'untracked'
  | 'unknown'
  | Withheld;

export type TreatmentKind = 'mht' | 'hormonal-contraception' | 'mood-medication' | 'other' | Withheld;

export type TreatmentChange = {
  answer: 'yes' | 'no' | NotSure | Withheld;
  date?: string;
  kind?: TreatmentKind;
};

export type ScaleFieldId = 'mood' | 'anxiety' | 'interference' | 'sleep' | 'vasomotor';

export type CheckInAnswers = Partial<Record<ScaleFieldId, ScaleAnswer>> & {
  bleeding?: BleedingState;
  treatmentChange?: TreatmentChange;
};

export type CheckInEntry = CheckInAnswers & {
  id: string;
  dateKey: string;
  createdAt: string;
  updatedAt: string;
};

export type HistoryAnswer = 'yes' | 'no' | NotSure | Withheld;

export type CareCountry = 'ES' | 'unknown';

export type ActivityStep = 'concern' | 'example' | 'question' | 'preview';

export type ActivityState = {
  step: ActivityStep;
  concernId?: string;
  exampleId?: string;
  questionId?: string;
};

export type BriefSectionId =
  | 'mood'
  | 'anxiety'
  | 'interference'
  | 'sleep'
  | 'vasomotor'
  | 'bleeding'
  | 'treatment'
  | 'history'
  | 'focus'
  | 'questions';

export type BriefState = {
  questionIds: string[];
  focus?: { concernId: string; exampleId?: string };
  hidden: BriefSectionId[];
};

export type ConsultaData = {
  version: 1;
  entries: CheckInEntry[];
  depressionHistory?: HistoryAnswer;
  careCountry: CareCountry;
  activity: ActivityState;
  brief: BriefState;
};
