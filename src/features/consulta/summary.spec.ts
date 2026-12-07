import { describe, expect, it } from 'vitest';
import { upsertEntry } from './checkins';
import { FIXTURES } from './fixtures';
import { emptyData } from './storage';
import { briefToText, buildBrief, periodFor, summarizeScale } from './summary';

const TODAY = '2026-12-02';

describe('summaries', () => {
  it('produces the acceptance example brief from the baseline fixture', () => {
    const data = FIXTURES.baseline(TODAY);
    data.brief = {
      questionIds: ['q.timing', 'q.depression-assessment'],
      focus: { concernId: 'c.mood', exampleId: 'e.work' },
      hidden: ['history'],
    };

    expect(briefToText(buildBrief(data, TODAY), data.brief.hidden)).toBe(
      [
        'Resumen para mi consulta',
        'Periodo: del 19 nov 2026 al 2 dic 2026 (últimos 14 días).',
        'Días con registro: 5 de 14.',
        '',
        'Ánimo',
        '- Anoté ánimo bajo 3 de 5 días con respuesta, entre el 23 nov 2026 y el 1 dic 2026.',
        '',
        'Nervios o ansiedad',
        '- Anoté nervios o ansiedad 1 de 2 días con respuesta, el 23 nov 2026 (3 días sin respuesta).',
        '',
        'Impacto en el día a día',
        '- Me costó hacer lo que necesitaba 2 de 4 días con respuesta, entre el 23 nov 2026 y el 1 dic 2026 (1 día sin respuesta).',
        '',
        'Sueño',
        '- Anoté que dormí mal 3 de 5 días con respuesta, entre el 23 nov 2026 y el 1 dic 2026.',
        '',
        'Sofocos o sudores nocturnos',
        '- Anoté sofocos o sudores nocturnos 1 de 1 día con respuesta, el 26 nov 2026 (4 días sin respuesta).',
        '',
        'Sangrado',
        '- No lo sé: 5 días.',
        '',
        'Lo que quiero comentar',
        '- Lo que más me preocupa: mi ánimo.',
        '- Un ejemplo de cuándo me afectó: en el trabajo o los estudios.',
        '',
        'Mis preguntas',
        '1. ¿Podemos revisar cuándo empezaron estos cambios y cómo han evolucionado?',
        '2. ¿Necesito una valoración de depresión?',
        '',
        'Estas notas recogen lo que he observado. No establecen una causa ni un diagnóstico. El tratamiento se decide con mi profesional sanitario.',
      ].join('\n'),
    );
  });

  it('distinguishes explicit negatives, unsure, withheld and unanswered values', () => {
    const data = FIXTURES.withheldEverything(TODAY);
    const negative = upsertEntry([], TODAY, { mood: 'none' }, 't', () => 'x');
    expect([summarizeScale(data.entries, 'mood'), summarizeScale(data.entries, 'anxiety'), summarizeScale(data.entries, 'sleep'), summarizeScale(negative, 'mood')]).toEqual([
      { present: 0, answered: 0, unsure: 0, withheld: 1, unanswered: 0, firstPresent: undefined, lastPresent: undefined },
      { present: 0, answered: 0, unsure: 1, withheld: 0, unanswered: 0, firstPresent: undefined, lastPresent: undefined },
      { present: 0, answered: 0, unsure: 0, withheld: 0, unanswered: 1, firstPresent: undefined, lastPresent: undefined },
      { present: 0, answered: 1, unsure: 0, withheld: 0, unanswered: 0, firstPresent: undefined, lastPresent: undefined },
    ]);
  });

  it('keeps bleeding states distinct', () => {
    const entries = ['irregular', 'absent', 'untracked', 'unknown'].reduce(
      (acc, bleeding, index) => upsertEntry(acc, `2026-11-2${index}`, { bleeding: bleeding as never }, 't', () => `b${index}`),
      [],
    );
    const brief = buildBrief({ ...emptyData(), entries }, TODAY);
    expect(brief.sections.find((section) => section.id === 'bleeding').lines).toEqual([
      'Irregular (antes, después o diferente): 1 día; Sin sangrado: 1 día; No lo registro: 1 día; No lo sé: 1 día.',
    ]);
  });

  it('only counts entries inside the 14-day window', () => {
    const entries = [TODAY, '2026-11-19', '2026-11-18', '2026-12-03'].reduce(
      (acc, dateKey, index) => upsertEntry(acc, dateKey, { mood: 'mild' }, 't', () => `w${index}`),
      [],
    );
    expect(periodFor(entries, TODAY).entries.map((entry) => entry.dateKey)).toEqual(['2026-11-19', TODAY]);
  });

  it('supports a brief after a single entry and with no entries', () => {
    const single = buildBrief(FIXTURES.firstTimeSymptoms(TODAY), TODAY);
    const none = buildBrief(emptyData(), TODAY);
    expect([single.header[1], single.sections[0].lines[0], none.header[1]]).toEqual([
      'Días con registro: 1 de 14.',
      'Anoté ánimo bajo 1 de 1 día con respuesta, el 2 dic 2026.',
      'Días con registro: 0 de 14.',
    ]);
  });

  it('hides redacted sections from the exact exported text', () => {
    const data = FIXTURES.priorDepression(TODAY);
    const brief = buildBrief(data, TODAY);
    const shown = briefToText(brief, []);
    const redacted = briefToText(brief, ['history', 'mood']);
    expect([shown.includes('Antecedentes'), redacted.includes('Antecedentes'), redacted.includes('Ánimo\n'), redacted.includes('depresión')]).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });

  it.each(Object.entries(FIXTURES))('keeps observations descriptive for %s', (_, fixture) => {
    const brief = buildBrief(fixture(TODAY), TODAY);
    const observations = brief.sections
      .filter((section) => !['history', 'questions', 'treatment', 'focus'].includes(section.id))
      .flatMap((section) => section.lines)
      .join(' ');
    expect([/menopaus|perimenopaus|depresi|hormon|causa|diagn|riesgo/i.test(observations), brief.disclaimer.length > 0]).toEqual([false, true]);
  });

  it('records treatment changes with the date the user reported', () => {
    const brief = buildBrief(FIXTURES.treatmentChange(TODAY), TODAY);
    expect(brief.sections.find((section) => section.id === 'treatment').lines).toEqual([
      '24 nov 2026: cambio de tratamiento (terapia hormonal de la menopausia), según lo que anoté.',
    ]);
  });
});
