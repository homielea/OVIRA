import { SOURCES } from './content';
import type { ReviewStatus, Source } from './content';

export type EvidenceLabel = 'recognized' | 'context-dependent' | 'uncertain';

export const EVIDENCE_LABELS: Record<EvidenceLabel, { name: string; meaning: string }> = {
  recognized: {
    name: 'Reconocido',
    meaning: 'Guías clínicas u oficiales para pacientes describen una relación con la transición a la menopausia.',
  },
  'context-dependent': {
    name: 'Depende del contexto',
    meaning: 'Puede estar relacionado, pero hace falta matizarlo según cada situación.',
  },
  uncertain: {
    name: 'Incierto',
    meaning: 'La evidencia revisada no permite considerarlo un signo característico de la menopausia.',
  },
};

export const LABEL_DISCLAIMER =
  'Estas etiquetas son editoriales. No indican un diagnóstico, cuántas personas lo viven ni cuánto importa. Lo que te afecta a ti siempre merece una conversación.';

export type LibraryGroupId = 'sleep' | 'vasomotor' | 'cognition' | 'skin-hair' | 'joints' | 'genitourinary';

export const LIBRARY_GROUPS: Record<LibraryGroupId, string> = {
  sleep: 'Sueño',
  vasomotor: 'Sofocos y sudores',
  cognition: 'Concentración y memoria',
  'skin-hair': 'Piel y cabello',
  joints: 'Articulaciones',
  genitourinary: 'Zona vaginal y urinaria',
};

export type LibraryCard = {
  id: string;
  prdInventoryRef?: number;
  group: LibraryGroupId;
  title: string;
  label: EvidenceLabel;
  known: string;
  howToRecord: string;
  question: { id: string; text: string };
  sources: Source[];
  status: ReviewStatus;
  reviewer: string | null;
  reviewDate: string | null;
  draftedDate: string;
};

const draft = { status: 'draft-internal' as const, reviewer: null, reviewDate: null, draftedDate: '2026-12-02' };

export const LIBRARY_CARDS: LibraryCard[] = [
  {
    id: 'lib.sleep-onset.v1',
    prdInventoryRef: 15,
    group: 'sleep',
    title: 'Me cuesta conciliar el sueño',
    label: 'recognized',
    known: 'Los problemas de sueño se describen con frecuencia en la transición. Ayuda distinguir la dificultad para conciliar el sueño de los despertares durante la noche.',
    howToRecord: 'Anota si te costó conciliar el sueño y cómo te afectó al día siguiente.',
    question: { id: 'lib.q.sleep-onset', text: 'Me cuesta conciliar el sueño. ¿Qué opciones hay para mí?' },
    sources: [SOURCES.nhsSymptoms, SOURCES.msflash],
    ...draft,
  },
  {
    id: 'lib.night-waking.v1',
    prdInventoryRef: 14,
    group: 'sleep',
    title: 'Me despierto por la noche',
    label: 'recognized',
    known:
      'Despertarse durante la noche es un cambio reconocido. Una hora concreta, como las 3 de la madrugada, no tiene un significado diagnóstico establecido en las guías revisadas.',
    howToRecord: 'Anota los despertares y los sudores nocturnos por separado, y cómo te encontraste al día siguiente.',
    question: { id: 'lib.q.night-waking', text: '¿Qué puede estar influyendo en que me despierte por la noche?' },
    sources: [SOURCES.nhsSymptoms, SOURCES.msflash],
    ...draft,
  },
  {
    id: 'lib.hot-flashes.v1',
    group: 'vasomotor',
    title: 'Sofocos',
    label: 'recognized',
    known: 'Los sofocos son uno de los cambios más descritos en la transición. Su frecuencia, intensidad y duración varían mucho entre personas.',
    howToRecord: 'Anota cuándo aparecen, qué estabas haciendo y si interfieren con tu día.',
    question: { id: 'lib.q.hot-flashes', text: '¿Qué opciones hay para los sofocos en mi situación?' },
    sources: [SOURCES.nhsSymptoms, SOURCES.ese2025, SOURCES.aeemVasomotor],
    ...draft,
  },
  {
    id: 'lib.night-sweats.v1',
    group: 'vasomotor',
    title: 'Sudores nocturnos',
    label: 'recognized',
    known: 'Los sudores nocturnos son un cambio reconocido y pueden interrumpir el sueño.',
    howToRecord: 'Anótalos aparte de los despertares para que se vea si van juntos o no.',
    question: { id: 'lib.q.night-sweats', text: '¿Podemos hablar de mis sudores nocturnos y de cómo afectan a mi sueño?' },
    sources: [SOURCES.nhsSymptoms, SOURCES.aeemVasomotor],
    ...draft,
  },
  {
    id: 'lib.dizziness.v1',
    prdInventoryRef: 13,
    group: 'vasomotor',
    title: 'Mareo o sensación de inestabilidad',
    label: 'context-dependent',
    known: 'Se describe mareo junto a los sofocos. El mareo que aparece solo o se repite puede tener muchas explicaciones distintas.',
    howToRecord: 'Anota si el mareo coincide con un sofoco o aparece por separado, y con qué frecuencia.',
    question: { id: 'lib.q.dizziness', text: 'Tengo mareos. ¿Hace falta valorarlos aparte?' },
    sources: [SOURCES.nhsSymptoms],
    ...draft,
  },
  {
    id: 'lib.word-finding.v1',
    prdInventoryRef: 12,
    group: 'cognition',
    title: 'Se me van las palabras o pierdo el hilo',
    label: 'recognized',
    known: 'Las quejas de memoria y concentración se describen en la transición. Que aparezcan no supone un diagnóstico cognitivo.',
    howToRecord: 'Si quieres, anota un ejemplo concreto y en qué te afectó.',
    question: { id: 'lib.q.word-finding', text: 'Noto fallos de memoria o concentración. ¿Qué puede estar influyendo?' },
    sources: [SOURCES.nhsSymptoms, SOURCES.ese2025],
    ...draft,
  },
  {
    id: 'lib.sensory-overload.v1',
    prdInventoryRef: 10,
    group: 'cognition',
    title: 'Sobrecarga sensorial',
    label: 'uncertain',
    known: 'La evidencia revisada no lo recoge como un signo propio de la menopausia. Aun así, puede afectar mucho a tu día.',
    howToRecord: 'Describe con tus palabras la situación y cómo te afectó.',
    question: { id: 'lib.q.sensory-overload', text: 'Los ruidos, las luces o los estímulos me desbordan. ¿Con quién puedo hablarlo?' },
    sources: [SOURCES.figo, SOURCES.ese2025],
    ...draft,
  },
  {
    id: 'lib.dry-skin.v1',
    prdInventoryRef: 3,
    group: 'skin-hair',
    title: 'Piel seca o con picor',
    label: 'recognized',
    known: 'La piel seca o con picor se describe en la transición. La rapidez del cambio o una textura concreta no son específicas.',
    howToRecord: 'Anota dónde lo notas y desde cuándo.',
    question: { id: 'lib.q.dry-skin', text: 'Tengo la piel más seca o con picor. ¿Qué puedo hacer?' },
    sources: [SOURCES.nhsSymptoms],
    ...draft,
  },
  {
    id: 'lib.itchy-ears.v1',
    prdInventoryRef: 1,
    group: 'skin-hair',
    title: 'Picor en los oídos por la noche',
    label: 'uncertain',
    known: 'No se reconoce como un signo de la menopausia. El picor en una zona concreta tiene otras posibles explicaciones.',
    howToRecord: 'Anótalo como otro cambio en la piel o los oídos.',
    question: { id: 'lib.q.itchy-ears', text: 'Tengo picor en los oídos. ¿Conviene revisarlo?' },
    sources: [SOURCES.nhsSymptoms],
    ...draft,
  },
  {
    id: 'lib.hair-thinning.v1',
    prdInventoryRef: 11,
    group: 'skin-hair',
    title: 'Pelo más fino o caída del cabello',
    label: 'recognized',
    known: 'Se describe en la transición, aunque puede tener varias causas.',
    howToRecord: 'Anota el cambio y cómo ha evolucionado con el tiempo.',
    question: { id: 'lib.q.hair-thinning', text: 'Noto el pelo más fino. ¿Qué otras causas habría que descartar?' },
    sources: [SOURCES.nhsSymptoms],
    ...draft,
  },
  {
    id: 'lib.facial-hair.v1',
    prdInventoryRef: 7,
    group: 'skin-hair',
    title: 'Más vello en la cara',
    label: 'context-dependent',
    known: 'Puede aparecer, pero un cambio rápido o marcado merece una conversación clínica y no debe atribuirse sin más a la menopausia.',
    howToRecord: 'Anótalo como cambio en el vello facial y desde cuándo lo notas.',
    question: { id: 'lib.q.facial-hair', text: 'Me ha salido más vello en la cara. ¿Hace falta valorarlo?' },
    sources: [SOURCES.ese2025],
    ...draft,
  },
  {
    id: 'lib.crawling-skin.v1',
    prdInventoryRef: 17,
    group: 'skin-hair',
    title: 'Hormigueo o sensación de algo que recorre la piel',
    label: 'uncertain',
    known: 'No está establecido que se deba a la menopausia. Ovira no lo relaciona con niveles hormonales.',
    howToRecord: 'Anota la sensación, dónde la notas y si se repite.',
    question: { id: 'lib.q.crawling-skin', text: 'Noto hormigueo en la piel. ¿Conviene valorarlo?' },
    sources: [SOURCES.ese2025],
    ...draft,
  },
  {
    id: 'lib.achy-joints.v1',
    prdInventoryRef: 20,
    group: 'joints',
    title: 'Dolor en las articulaciones',
    label: 'recognized',
    known: 'El dolor articular se describe en la transición.',
    howToRecord: 'Si quieres, anota dónde te duele y cómo afecta a lo que haces.',
    question: { id: 'lib.q.achy-joints', text: 'Me duelen las articulaciones. ¿Qué opciones hay para mí?' },
    sources: [SOURCES.nhsSymptoms, SOURCES.ese2025],
    ...draft,
  },
  {
    id: 'lib.vaginal-dryness.v1',
    group: 'genitourinary',
    title: 'Sequedad vaginal',
    label: 'recognized',
    known: 'La sequedad vaginal es un cambio reconocido. Puedes hablar de sequedad, dolor y deseo por separado, solo si quieres.',
    howToRecord: 'Anótalo solo si quieres comentarlo en tu consulta.',
    question: { id: 'lib.q.vaginal-dryness', text: 'Tengo sequedad vaginal. ¿Qué opciones hay?' },
    sources: [SOURCES.nhsSymptoms, SOURCES.ese2025],
    ...draft,
  },
  {
    id: 'lib.urinary.v1',
    group: 'genitourinary',
    title: 'Cambios urinarios',
    label: 'recognized',
    known: 'Se describen cambios urinarios en la transición, como más urgencia para orinar.',
    howToRecord: 'Anota qué cambio notas y desde cuándo.',
    question: { id: 'lib.q.urinary', text: 'He notado cambios al orinar. ¿Qué puede estar pasando?' },
    sources: [SOURCES.nhsSymptoms, SOURCES.ese2025],
    ...draft,
  },
];

export const LIBRARY_DISCLAIMER =
  'Esta biblioteca es educativa. Si un cambio es nuevo, intenso o persistente, coméntalo con tu profesional sanitario.';
