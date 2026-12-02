import type { BleedingState, CareCountry, HistoryAnswer, ScaleAnswer, ScaleFieldId, TreatmentKind } from './types';

export type ReviewStatus = 'draft-internal' | 'approved';

export type Source = { label: string; url: string };

export const SOURCES = {
  figo: { label: 'FIGO 2026 · Khadilkar et al.', url: 'https://doi.org/10.1002/ijgo.70943' },
  nice: { label: 'NICE NG23 · Síntomas depresivos y depresión', url: 'https://www.nice.org.uk/guidance/ng23/chapter/recommendations' },
  meta2024: {
    label: 'Metaanálisis 2024 · Depresión en las etapas de la menopausia',
    url: 'https://www.sciencedirect.com/science/article/pii/S0165032724006438',
  },
  sanidad024: { label: 'Ministerio de Sanidad · Línea 024', url: 'https://www.sanidad.gob.es/linea024/home.htm' },
  nhsSymptoms: { label: 'NHS · Síntomas de la menopausia y la perimenopausia', url: 'https://www.nhs.uk/conditions/menopause-and-perimenopause/symptoms/' },
  ese2025: { label: 'Guía clínica de la European Society of Endocrinology, 2025', url: 'https://doi.org/10.1093/ejendo/lvaf206' },
  aeemVasomotor: { label: 'AEEM · Bitácora de síntomas vasomotores', url: 'https://aeem.es/wp-content/uploads/2025/01/Bitacora-Sintomas-vasomotoras_6as-1.pdf' },
  msflash: { label: 'McCurry et al. · Ensayo MsFLASH de TCC para el insomnio', url: 'https://pubmed.ncbi.nlm.nih.gov/27213646/' },
} satisfies Record<string, Source>;

export const SCALE_QUESTIONS: Record<ScaleFieldId, { label: string; hint?: string; options: Record<'none' | 'mild' | 'moderate' | 'severe', string> }> = {
  mood: {
    label: '¿Cómo ha estado tu ánimo hoy?',
    options: { none: 'Sin ánimo bajo', mild: 'Algo bajo', moderate: 'Bastante bajo', severe: 'Muy bajo' },
  },
  anxiety: {
    label: '¿Has sentido nervios o ansiedad?',
    options: { none: 'No', mild: 'Un poco', moderate: 'Bastante', severe: 'Mucho' },
  },
  interference: {
    label: '¿Cuánto te ha costado hacer lo que necesitabas hoy?',
    hint: 'Trabajo, casa, cuidados u otras actividades.',
    options: { none: 'Nada', mild: 'Un poco', moderate: 'Bastante', severe: 'Mucho' },
  },
  sleep: {
    label: '¿Has dormido mal?',
    options: { none: 'No, he dormido bien', mild: 'Un poco mal', moderate: 'Bastante mal', severe: 'Muy mal' },
  },
  vasomotor: {
    label: '¿Has tenido sofocos o sudores nocturnos?',
    options: { none: 'No', mild: 'Leves', moderate: 'Moderados', severe: 'Intensos' },
  },
};

export const COMMON_OPTIONS = { unsure: 'No lo sé', withheld: 'Prefiero no decirlo' } as const;

export const scaleAnswerLabel = (field: ScaleFieldId, answer: ScaleAnswer) =>
  answer === 'unsure' || answer === 'withheld' ? COMMON_OPTIONS[answer] : SCALE_QUESTIONS[field].options[answer];

export const BLEEDING_LABEL = 'Sangrado o regla';

export const BLEEDING_OPTIONS: Record<BleedingState, string> = {
  regular: 'Como de costumbre',
  irregular: 'Irregular (antes, después o diferente)',
  'heavy-unusual': 'Más abundante o inusual',
  absent: 'Sin sangrado',
  untracked: 'No lo registro',
  unknown: 'No lo sé',
  withheld: 'Prefiero no decirlo',
};

export const TREATMENT_LABEL = '¿Has empezado, dejado o cambiado algún tratamiento?';

export const TREATMENT_ANSWERS: Record<'yes' | 'no' | 'unsure' | 'withheld', string> = {
  no: 'No',
  yes: 'Sí',
  unsure: 'No lo sé',
  withheld: 'Prefiero no decirlo',
};

export const TREATMENT_KINDS: Record<TreatmentKind, string> = {
  mht: 'Terapia hormonal de la menopausia',
  'hormonal-contraception': 'Anticonceptivo hormonal',
  'mood-medication': 'Medicación para el ánimo o la ansiedad',
  other: 'Otro tratamiento',
  withheld: 'Prefiero no decirlo',
};

export const HISTORY_LABEL = '¿Alguna vez un profesional sanitario te ha diagnosticado depresión?';

export const HISTORY_OPTIONS: Record<HistoryAnswer, string> = {
  yes: 'Sí',
  no: 'No',
  unsure: 'No lo sé',
  withheld: 'Prefiero no decirlo',
};

export type Question = { id: string; text: string };

export const QUESTIONS: Question[] = [
  { id: 'q.perimenopause-factor', text: '¿Podría la perimenopausia ser uno de los factores?' },
  {
    id: 'q.treatment-options',
    text: 'Con mis síntomas y mis antecedentes, ¿deberíamos hablar de terapia hormonal, de terapia para la depresión o de ambas?',
  },
  { id: 'q.depression-assessment', text: '¿Necesito una valoración de depresión?' },
  { id: 'q.timing', text: '¿Podemos revisar cuándo empezaron estos cambios y cómo han evolucionado?' },
  { id: 'q.menopause-cbt', text: '¿Me podría ayudar una terapia psicológica (TCC) adaptada a la menopausia?' },
  { id: 'q.sleep', text: '¿Qué opciones hay para mejorar mi sueño?' },
  { id: 'q.bleeding', text: '¿Hace falta revisar los cambios en mi sangrado?' },
];

export const MAX_QUESTIONS = 3;

export const CONCERNS: Record<string, string> = {
  'c.mood': 'Mi ánimo',
  'c.anxiety': 'Nervios o ansiedad',
  'c.sleep': 'Mi sueño',
  'c.vasomotor': 'Sofocos o sudores nocturnos',
  'c.bleeding': 'Cambios en el sangrado',
  'c.focus': 'Concentración o memoria',
  'c.other': 'Otra cosa',
};

export const EXAMPLES: Record<string, string> = {
  'e.work': 'En el trabajo o los estudios',
  'e.home': 'En casa o en los cuidados',
  'e.relationships': 'Con mi pareja, familia o amistades',
  'e.rest': 'Al descansar o dormir',
  'e.leisure': 'En el tiempo libre',
  'e.other': 'En otro momento',
};

export type CareCard = {
  claimId: string;
  title: string;
  body: string[];
  questionIds: string[];
  limitations: string;
  sources: Source[];
  status: ReviewStatus;
  reviewer: string | null;
  reviewDate: string | null;
  publishedDate: string;
};

export const CARE_CARDS: CareCard[] = [
  {
    claimId: 'care.low-mood-transition.v1',
    title: 'Ánimo bajo durante la transición',
    body: [
      'En la transición a la menopausia pueden aparecer ánimo bajo, irritabilidad, ansiedad y problemas de sueño. Influyen varios factores a la vez: los cambios hormonales, el sueño, los sofocos, los antecedentes de salud mental, otras enfermedades y el estrés.',
      'Si el ánimo bajo empezó a la vez que otros síntomas de la menopausia, puedes preguntar por la terapia hormonal o por una terapia psicológica (TCC) adaptada a la menopausia. La decisión se toma con tu profesional sanitario.',
    ],
    questionIds: ['q.perimenopause-factor', 'q.menopause-cbt'],
    limitations: 'La evidencia varía según la pregunta y el contexto. Tus registros no pueden establecer una causa.',
    sources: [SOURCES.figo, SOURCES.nice],
    status: 'draft-internal',
    reviewer: null,
    reviewDate: null,
    publishedDate: '2026-03-27',
  },
  {
    claimId: 'care.suspected-depression.v1',
    title: 'Si crees que puede ser depresión',
    body: [
      'Cuando se sospecha o ya hay un diagnóstico de depresión, las guías indican seguir la atención específica para la depresión. Tener antecedentes de depresión es información útil para tu consulta.',
      'Puedes pedir una valoración y hablar de qué opciones encajan contigo. Ovira no diagnostica ni recomienda tratamientos.',
    ],
    questionIds: ['q.depression-assessment', 'q.treatment-options'],
    limitations: 'Las cifras de los estudios describen grupos de personas, no tu riesgo individual.',
    sources: [SOURCES.nice, SOURCES.figo, SOURCES.meta2024],
    status: 'draft-internal',
    reviewer: null,
    reviewDate: null,
    publishedDate: '2026-03-27',
  },
];

export type HelpPack = {
  country: CareCountry;
  status: ReviewStatus;
  emergency: { label: string; tel?: string; instruction: string };
  crisisLine?: { label: string; tel: string; description: string; source: Source };
  appointment: string;
};

export const HELP_PACKS: Record<CareCountry, HelpPack> = {
  ES: {
    country: 'ES',
    status: 'draft-internal',
    emergency: { label: 'Llamar al 112', tel: '112', instruction: 'Si puedes estar en peligro inmediato, llama al 112.' },
    crisisLine: {
      label: 'Llamar al 024',
      tel: '024',
      description: 'Línea 024 de atención a la conducta suicida. Gratuita y disponible las 24 horas.',
      source: SOURCES.sanidad024,
    },
    appointment: 'Para una cita, contacta con tu centro de salud o tu médico de atención primaria.',
  },
  unknown: {
    country: 'unknown',
    status: 'draft-internal',
    emergency: {
      label: 'Contacta con los servicios de emergencia locales',
      instruction: 'Si puedes estar en peligro inmediato, llama al número de emergencias del lugar donde estás.',
    },
    appointment: 'Para una cita, contacta con tu servicio de salud habitual.',
  },
};

export const CARE_COUNTRIES: Record<CareCountry, string> = {
  ES: 'España',
  unknown: 'Otro país o no lo sé',
};
