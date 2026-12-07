import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { removeEntry, SCALE_FIELDS } from '../checkins';
import { BLEEDING_LABEL, BLEEDING_OPTIONS, TREATMENT_ANSWERS, TREATMENT_KINDS, scaleAnswerLabel } from '../content';
import { formatDateKey } from '../dates';
import { useConsulta } from '../store';
import { periodFor } from '../summary';
import type { CheckInEntry } from '../types';
import { Confirm, ScreenTitle } from './ui';
import { path } from '../flag';

const FIELD_NAMES = {
  mood: 'Ánimo',
  anxiety: 'Nervios o ansiedad',
  interference: 'Dificultad en el día a día',
  sleep: 'Dormir mal',
  vasomotor: 'Sofocos o sudores',
} as const;

const Value = ({ text, missing = false }: { text: string; missing?: boolean }) =>
  missing ? <span className="italic text-[#6b5a75]">— {text}</span> : <span className="font-medium">{text}</span>;

const treatmentText = (entry: CheckInEntry) => {
  const change = entry.treatmentChange;
  if (!change) return null;
  if (change.answer !== 'yes') return TREATMENT_ANSWERS[change.answer];
  return [`Sí`, change.kind && TREATMENT_KINDS[change.kind].toLowerCase(), change.date && `el ${formatDateKey(change.date)}`].filter(Boolean).join(', ');
};

const EntryDetails = ({ entry }: { entry: CheckInEntry }) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
    {SCALE_FIELDS.map((field) => (
      <React.Fragment key={field}>
        <dt>{FIELD_NAMES[field]}</dt>
        <dd>{entry[field] ? <Value text={scaleAnswerLabel(field, entry[field])} /> : <Value text="Sin respuesta" missing />}</dd>
      </React.Fragment>
    ))}
    <dt>{BLEEDING_LABEL}</dt>
    <dd>{entry.bleeding ? <Value text={BLEEDING_OPTIONS[entry.bleeding]} /> : <Value text="Sin respuesta" missing />}</dd>
    <dt>Cambio de tratamiento</dt>
    <dd>{treatmentText(entry) ? <Value text={treatmentText(entry)} /> : <Value text="Sin respuesta" missing />}</dd>
  </dl>
);

export const TimelineScreen = () => {
  const { data, todayKey, update } = useConsulta();
  const period = periodFor(data.entries, todayKey);
  const byDate = new Map(period.entries.map((entry) => [entry.dateKey, entry]));

  return (
    <>
      <div className="space-y-2">
        <ScreenTitle>Mis últimos 14 días</ScreenTitle>
        <p>
          Del {formatDateKey(period.start)} al {formatDateKey(period.end)}. Días con registro: {period.entries.length} de 14.
        </p>
        <p className="text-sm text-[#5b4a66]">«Sin respuesta» significa que no contestaste esa pregunta. «No» o «Sin ánimo bajo» son respuestas tuyas.</p>
      </div>
      <ol className="space-y-3">
        {[...period.dateKeys].reverse().map((dateKey) => {
          const entry = byDate.get(dateKey);
          return (
            <li key={dateKey} className="rounded-2xl border border-[#eedff2] bg-white p-4">
              <h2 className="font-semibold">
                {formatDateKey(dateKey)}
                {dateKey === todayKey ? ' (hoy)' : ''}
              </h2>
              {entry ? (
                <div className="mt-2 space-y-3">
                  <EntryDetails entry={entry} />
                  <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline" size="sm" className="min-h-11">
                      <Link to={`${path('registro')}?fecha=${dateKey}`}>Editar</Link>
                    </Button>
                    <Confirm
                      trigger={
                        <Button variant="outline" size="sm" className="min-h-11">
                          Borrar
                        </Button>
                      }
                      title="¿Borrar este registro?"
                      description={`Se borrará el registro del ${formatDateKey(dateKey)} de este dispositivo.`}
                      confirmLabel="Borrar"
                      onConfirm={() => update((current) => ({ ...current, entries: removeEntry(current.entries, entry.id) }))}
                    />
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-sm">
                  <Value text="Sin registro" missing />{' '}
                  <Link to={`${path('registro')}?fecha=${dateKey}`} className="ml-2 underline">
                    Añadir
                  </Link>
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
};
