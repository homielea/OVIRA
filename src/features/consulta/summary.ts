import { BLEEDING_OPTIONS, CONCERNS, EXAMPLES, HISTORY_OPTIONS, TREATMENT_KINDS } from './content';
import { formatDateKey, windowDateKeys } from './dates';
import type { BleedingState, BriefSectionId, CheckInEntry, ConsultaData, Level, ScaleFieldId } from './types';
import { questionText } from './questions';

const LEVELS: Level[] = ['none', 'mild', 'moderate', 'severe'];
const isLevel = (value: string | undefined): value is Level => LEVELS.includes(value as Level);

export type Period = { start: string; end: string; dateKeys: string[]; entries: CheckInEntry[] };

export const periodFor = (entries: CheckInEntry[], todayKey: string): Period => {
  const dateKeys = windowDateKeys(todayKey);
  const inWindow = new Set(dateKeys);
  return {
    start: dateKeys[0],
    end: dateKeys[dateKeys.length - 1],
    dateKeys,
    entries: entries.filter((entry) => inWindow.has(entry.dateKey)).sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
  };
};

export type ScaleSummary = {
  present: number;
  answered: number;
  unsure: number;
  withheld: number;
  unanswered: number;
  firstPresent?: string;
  lastPresent?: string;
};

export const summarizeScale = (entries: CheckInEntry[], field: ScaleFieldId): ScaleSummary => {
  const presentDates = entries.filter((entry) => isLevel(entry[field]) && entry[field] !== 'none').map((entry) => entry.dateKey);
  return {
    present: presentDates.length,
    answered: entries.filter((entry) => isLevel(entry[field])).length,
    unsure: entries.filter((entry) => entry[field] === 'unsure').length,
    withheld: entries.filter((entry) => entry[field] === 'withheld').length,
    unanswered: entries.filter((entry) => entry[field] === undefined).length,
    firstPresent: presentDates[0],
    lastPresent: presentDates[presentDates.length - 1],
  };
};

export const summarizeBleeding = (entries: CheckInEntry[]) => {
  const counts = new Map<BleedingState, number>();
  entries.forEach((entry) => {
    if (entry.bleeding) counts.set(entry.bleeding, (counts.get(entry.bleeding) ?? 0) + 1);
  });
  return {
    counts: (Object.keys(BLEEDING_OPTIONS) as BleedingState[]).filter((state) => counts.has(state)).map((state) => ({ state, days: counts.get(state) })),
    unanswered: entries.filter((entry) => !entry.bleeding).length,
  };
};

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

const SCALE_LINES: Record<ScaleFieldId, { present: string; absent: string }> = {
  mood: { present: 'Anoté ánimo bajo', absent: 'No anoté ánimo bajo' },
  anxiety: { present: 'Anoté nervios o ansiedad', absent: 'No anoté nervios ni ansiedad' },
  interference: { present: 'Me costó hacer lo que necesitaba', absent: 'No anoté dificultad para hacer lo que necesitaba' },
  sleep: { present: 'Anoté que dormí mal', absent: 'No anoté problemas de sueño' },
  vasomotor: { present: 'Anoté sofocos o sudores nocturnos', absent: 'No anoté sofocos ni sudores nocturnos' },
};

export const scaleLine = (field: ScaleFieldId, summary: ScaleSummary) => {
  const copy = SCALE_LINES[field];
  const extras = [
    summary.unsure && plural(summary.unsure, 'día con «no lo sé»', 'días con «no lo sé»'),
    summary.withheld && plural(summary.withheld, 'día sin compartir', 'días sin compartir'),
    summary.unanswered && plural(summary.unanswered, 'día sin respuesta', 'días sin respuesta'),
  ].filter(Boolean);
  const tail = extras.length ? ` (${extras.join(', ')})` : '';
  if (summary.answered === 0) return `Sin respuestas en los días registrados${tail}.`;
  const denominator = plural(summary.answered, 'día con respuesta', 'días con respuesta');
  if (summary.present === 0) return `${copy.absent}: 0 de ${denominator}${tail}.`;
  const range =
    summary.firstPresent === summary.lastPresent
      ? `, el ${formatDateKey(summary.firstPresent)}`
      : `, entre el ${formatDateKey(summary.firstPresent)} y el ${formatDateKey(summary.lastPresent)}`;
  return `${copy.present} ${summary.present} de ${denominator}${range}${tail}.`;
};

export const bleedingLine = (entries: CheckInEntry[]) => {
  const { counts, unanswered } = summarizeBleeding(entries);
  const tail = unanswered ? ` (${plural(unanswered, 'día sin respuesta', 'días sin respuesta')})` : '';
  if (!counts.length) return `Sin respuestas en los días registrados${tail}.`;
  const parts = counts.map(({ state, days }) => `${BLEEDING_OPTIONS[state]}: ${plural(days, 'día', 'días')}`);
  return `${parts.join('; ')}${tail}.`;
};

export const treatmentLines = (entries: CheckInEntry[]) =>
  entries
    .filter((entry) => entry.treatmentChange?.answer === 'yes')
    .map((entry) => {
      const change = entry.treatmentChange;
      const kind = change.kind ? TREATMENT_KINDS[change.kind].toLowerCase() : 'tratamiento sin especificar';
      return `${formatDateKey(change.date ?? entry.dateKey)}: cambio de tratamiento (${kind}), según lo que anoté.`;
    });

export type BriefSection = { id: BriefSectionId; title: string; lines: string[] };

export const BRIEF_SECTION_TITLES: Record<BriefSectionId, string> = {
  mood: 'Ánimo',
  anxiety: 'Nervios o ansiedad',
  interference: 'Impacto en el día a día',
  sleep: 'Sueño',
  vasomotor: 'Sofocos o sudores nocturnos',
  bleeding: 'Sangrado',
  treatment: 'Cambios de tratamiento',
  history: 'Antecedentes',
  focus: 'Lo que quiero comentar',
  questions: 'Mis preguntas',
};

export const BRIEF_DISCLAIMER =
  'Estas notas recogen lo que he observado. No establecen una causa ni un diagnóstico. El tratamiento se decide con mi profesional sanitario.';

export type Brief = { header: string[]; sections: BriefSection[]; disclaimer: string };

export const buildBrief = (data: ConsultaData, todayKey: string): Brief => {
  const period = periodFor(data.entries, todayKey);
  const { entries } = period;
  const scaleFields: ScaleFieldId[] = ['mood', 'anxiety', 'interference', 'sleep', 'vasomotor'];
  const sections: BriefSection[] = scaleFields.map((field) => ({
    id: field,
    title: BRIEF_SECTION_TITLES[field],
    lines: [scaleLine(field, summarizeScale(entries, field))],
  }));
  sections.push({ id: 'bleeding', title: BRIEF_SECTION_TITLES.bleeding, lines: [bleedingLine(entries)] });

  const treatments = treatmentLines(entries);
  if (treatments.length) sections.push({ id: 'treatment', title: BRIEF_SECTION_TITLES.treatment, lines: treatments });

  if (data.depressionHistory) {
    sections.push({
      id: 'history',
      title: BRIEF_SECTION_TITLES.history,
      lines: [`¿Diagnóstico previo de depresión por un profesional sanitario?: ${HISTORY_OPTIONS[data.depressionHistory].toLowerCase()}.`],
    });
  }

  const focus = data.brief.focus;
  if (focus) {
    sections.push({
      id: 'focus',
      title: BRIEF_SECTION_TITLES.focus,
      lines: [
        `Lo que más me preocupa: ${CONCERNS[focus.concernId]?.toLowerCase() ?? focus.concernId}.`,
        ...(focus.exampleId ? [`Un ejemplo de cuándo me afectó: ${EXAMPLES[focus.exampleId]?.toLowerCase() ?? focus.exampleId}.`] : []),
      ],
    });
  }

  if (data.brief.questionIds.length) {
    sections.push({
      id: 'questions',
      title: BRIEF_SECTION_TITLES.questions,
      lines: data.brief.questionIds.map((id, index) => `${index + 1}. ${questionText(id)}`),
    });
  }

  return {
    header: [
      `Periodo: del ${formatDateKey(period.start)} al ${formatDateKey(period.end)} (últimos 14 días).`,
      `Días con registro: ${entries.length} de 14.`,
    ],
    sections,
    disclaimer: BRIEF_DISCLAIMER,
  };
};

export const visibleSections = (brief: Brief, hidden: BriefSectionId[]) => brief.sections.filter((section) => !hidden.includes(section.id));

export const briefToText = (brief: Brief, hidden: BriefSectionId[]) =>
  [
    'Resumen para mi consulta',
    ...brief.header,
    '',
    ...visibleSections(brief, hidden).flatMap((section) => [section.title, ...section.lines.map((line) => (/^\d+\./.test(line) ? line : `- ${line}`)), '']),
    brief.disclaimer,
  ].join('\n');
