import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { toggleQuestion } from '../activity';
import { CARE_CARDS, MAX_QUESTIONS } from '../content';
import { useConsulta } from '../store';
import { ActionLink, DraftBadge, ScreenTitle } from './ui';
import { path } from '../flag';
import { questionText } from '../questions';

export const CareScreen = () => {
  const { data, update } = useConsulta();
  const selected = data.brief.questionIds;

  return (
    <>
      <div className="space-y-2">
        <ScreenTitle>Ánimo y opciones de cuidado</ScreenTitle>
        <p>Información para preparar la conversación con tu profesional sanitario. No sustituye una valoración.</p>
      </div>
      {CARE_CARDS.map((card) => (
        <article key={card.claimId} aria-labelledby={card.claimId} data-claim-id={card.claimId} className="space-y-3 rounded-2xl border border-[#eedff2] bg-white p-4">
          <DraftBadge />
          <h2 id={card.claimId} className="text-lg font-semibold">
            {card.title}
          </h2>
          {card.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p className="text-sm text-[#5b4a66]">Límites: {card.limitations}</p>
          <fieldset className="space-y-2">
            <legend className="font-medium">Preguntas para tu consulta ({selected.length} de {MAX_QUESTIONS} elegidas)</legend>
            {card.questionIds.map((id) => {
              const checked = selected.includes(id);
              return (
                <label key={id} className="flex min-h-11 items-start gap-3">
                  <Checkbox
                    className="mt-1"
                    checked={checked}
                    disabled={!checked && selected.length >= MAX_QUESTIONS}
                    onCheckedChange={() => update((current) => ({ ...current, brief: toggleQuestion(current.brief, id) }))}
                  />
                  <span>{questionText(id)}</span>
                </label>
              );
            })}
          </fieldset>
          <div className="text-sm">
            <h3 className="font-medium">Fuentes</h3>
            <ul className="list-disc pl-5">
              {card.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer noopener" className="underline">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
      <ActionLink to={path('resumen')}>Ver mi resumen</ActionLink>
    </>
  );
};
