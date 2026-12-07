import React, { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { hasAnsweredSymptom, removeEntry, SCALE_FIELDS, upsertEntry } from '../checkins';
import {
  BLEEDING_LABEL,
  BLEEDING_OPTIONS,
  COMMON_OPTIONS,
  HISTORY_LABEL,
  HISTORY_OPTIONS,
  SCALE_QUESTIONS,
  TREATMENT_ANSWERS,
  TREATMENT_KINDS,
  TREATMENT_LABEL,
} from '../content';
import { formatDateKey, windowDateKeys } from '../dates';
import { useConsulta } from '../store';
import type { CheckInAnswers, HistoryAnswer, ScaleAnswer } from '../types';
import { ActionLink, ChoiceGroup, Confirm, ScreenTitle } from './ui';
import { path } from '../flag';

const toOptions = (record: Record<string, string>) => Object.entries(record).map(([value, label]) => ({ value, label }));

const scaleOptions = (field: (typeof SCALE_FIELDS)[number]) => [...toOptions(SCALE_QUESTIONS[field].options), ...toOptions(COMMON_OPTIONS)];

type Status = 'idle' | 'invalid' | 'failed' | 'saved';

export const CheckInScreen = () => {
  const { data, todayKey, update, createId } = useConsulta();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const requested = params.get('fecha');
  const dateKey = requested && windowDateKeys(todayKey).includes(requested) ? requested : todayKey;
  const existing = data.entries.find((entry) => entry.dateKey === dateKey);

  const [answers, setAnswers] = useState<CheckInAnswers>(() => {
    if (!existing) return {};
    const { id, dateKey: _date, createdAt, updatedAt, ...rest } = existing;
    return rest;
  });
  const [history, setHistory] = useState<HistoryAnswer | undefined>(data.depressionHistory);
  const [status, setStatus] = useState<Status>('idle');
  const saving = useRef(false);

  const set = <K extends keyof CheckInAnswers>(key: K, value: CheckInAnswers[K] | undefined) => {
    setStatus('idle');
    setAnswers((current) => {
      const next = { ...current };
      if (value === undefined) delete next[key];
      else next[key] = value;
      return next;
    });
  };

  const save = () => {
    if (saving.current) return;
    if (!hasAnsweredSymptom(answers)) {
      setStatus('invalid');
      return;
    }
    saving.current = true;
    const result = update((current) => ({
      ...current,
      depressionHistory: history,
      entries: upsertEntry(current.entries, dateKey, answers, new Date().toISOString(), createId),
    }));
    saving.current = false;
    setStatus(result.ok ? 'saved' : 'failed');
  };

  const remove = () => {
    if (!existing) return;
    const result = update((current) => ({ ...current, entries: removeEntry(current.entries, existing.id) }));
    if (result.ok) navigate(path('cronologia'));
    else setStatus('failed');
  };

  const change = answers.treatmentChange;

  if (status === 'saved') {
    return (
      <section aria-labelledby="saved-title" className="space-y-4">
        <ScreenTitle>Registro guardado</ScreenTitle>
        <p id="saved-title" role="status">
          Hemos guardado tu registro del {formatDateKey(dateKey)} en este dispositivo.
        </p>
        <div className="grid gap-3">
          <ActionLink to={path('resumen')} primary>
            Ver mi resumen para la consulta
          </ActionLink>
          <ActionLink to={path('prepara')}>Prepara tu próxima consulta</ActionLink>
          <ActionLink to={path('cronologia')}>Mis últimos 14 días</ActionLink>
        </div>
      </section>
    );
  }

  return (
    <>
      <div className="space-y-2">
        <ScreenTitle>{existing ? 'Editar registro' : 'Registro rápido'}</ScreenTitle>
        <p>
          {formatDateKey(dateKey)}
          {dateKey === todayKey ? ' (hoy)' : ''}. Responde solo lo que quieras. Basta con una respuesta para guardar.
        </p>
      </div>

      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        {SCALE_FIELDS.map((field) => (
          <ChoiceGroup
            key={field}
            legend={SCALE_QUESTIONS[field].label}
            hint={SCALE_QUESTIONS[field].hint}
            options={scaleOptions(field)}
            value={answers[field]}
            onChange={(value) => set(field, value as ScaleAnswer)}
          />
        ))}

        <ChoiceGroup legend={BLEEDING_LABEL} options={toOptions(BLEEDING_OPTIONS)} value={answers.bleeding} onChange={(value) => set('bleeding', value as never)} />

        <ChoiceGroup
          legend={TREATMENT_LABEL}
          hint="Por ejemplo, terapia hormonal, anticonceptivos o medicación para el ánimo. Anótalo tal como lo recuerdas."
          options={toOptions(TREATMENT_ANSWERS)}
          value={change?.answer}
          onChange={(value) => set('treatmentChange', value ? { ...change, answer: value as never } : undefined)}
        />
        {change?.answer === 'yes' && (
          <div className="space-y-4 rounded-2xl border border-dashed border-[#d9c6e0] p-4">
            <label className="block space-y-1">
              <span className="font-medium">Fecha del cambio (opcional)</span>
              <input
                type="date"
                max={todayKey}
                value={change.date ?? ''}
                onChange={(event) => set('treatmentChange', { ...change, date: event.target.value || undefined })}
                className="block min-h-11 w-full rounded-xl border border-[#d9c6e0] px-3"
              />
            </label>
            <ChoiceGroup
              legend="¿Qué tipo de tratamiento? (opcional)"
              options={toOptions(TREATMENT_KINDS)}
              value={change.kind}
              onChange={(value) => set('treatmentChange', { ...change, kind: value as never })}
            />
          </div>
        )}

        <details className="rounded-2xl border border-[#eedff2] bg-white p-4" open={history !== undefined}>
          <summary className="cursor-pointer font-medium">Antecedentes (opcional, se guarda en tu perfil)</summary>
          <p className="mt-2 text-sm text-[#5b4a66]">Puede ser útil para tu consulta. Por defecto no aparece en el resumen.</p>
          <div className="mt-3">
            <ChoiceGroup
              legend={HISTORY_LABEL}
              options={toOptions(HISTORY_OPTIONS)}
              value={history}
              onChange={(value) => {
                setStatus('idle');
                setHistory(value as HistoryAnswer);
              }}
            />
          </div>
        </details>

        {status === 'invalid' && (
          <p role="alert" className="rounded-xl bg-[#fff1ee] p-3 text-[#8c1d18]">
            Responde al menos una pregunta sobre cómo estás o sobre el sangrado para guardar el registro.
          </p>
        )}
        {status === 'failed' && (
          <p role="alert" className="rounded-xl bg-[#fff1ee] p-3 text-[#8c1d18]">
            No hemos podido guardar en este dispositivo. Tus respuestas siguen aquí. Inténtalo de nuevo.
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" className="min-h-12 flex-1 bg-[#35263f] text-base hover:bg-[#4a3757]">
            Guardar registro
          </Button>
          {existing && (
            <Confirm
              trigger={
                <Button type="button" variant="outline" className="min-h-12">
                  Borrar este registro
                </Button>
              }
              title="¿Borrar este registro?"
              description={`Se borrará el registro del ${formatDateKey(dateKey)} de este dispositivo. Tu resumen se actualizará.`}
              confirmLabel="Borrar"
              onConfirm={remove}
            />
          )}
        </div>
      </form>
    </>
  );
};
