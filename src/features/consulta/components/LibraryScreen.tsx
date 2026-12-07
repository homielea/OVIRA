import React, { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { toggleQuestion } from '../activity';
import { MAX_QUESTIONS } from '../content';
import { path } from '../flag';
import { EVIDENCE_LABELS, LABEL_DISCLAIMER, LIBRARY_CARDS, LIBRARY_DISCLAIMER, LIBRARY_GROUPS } from '../library';
import type { EvidenceLabel, LibraryCard, LibraryGroupId } from '../library';
import { useConsulta } from '../store';
import { ActionLink, DraftBadge, ScreenTitle } from './ui';

const LABEL_STYLES: Record<EvidenceLabel, string> = {
  recognized: 'border-[#2f6b3f] text-[#1f4d2c]',
  'context-dependent': 'border-[#8a5a00] text-[#5c3d00]',
  uncertain: 'border-[#5b4a66] text-[#3d3147]',
};

const LabelTag = ({ label }: { label: EvidenceLabel }) => (
  <span className={`inline-block rounded-full border bg-white px-2 py-0.5 text-xs font-semibold ${LABEL_STYLES[label]}`}>
    Evidencia: {EVIDENCE_LABELS[label].name}
  </span>
);

const Card = ({ card }: { card: LibraryCard }) => {
  const { data, update } = useConsulta();
  const selected = data.brief.questionIds;
  const checked = selected.includes(card.question.id);
  const headingId = `${card.id}-title`;

  return (
    <article aria-labelledby={headingId} data-claim-id={card.id} className="space-y-3 rounded-2xl border border-[#eedff2] bg-white p-4">
      <div className="flex flex-wrap gap-2">
        <LabelTag label={card.label} />
        <DraftBadge />
      </div>
      <h3 id={headingId} className="text-lg font-semibold">
        {card.title}
      </h3>
      <div>
        <h4 className="text-sm font-medium text-[#5b4a66]">Lo que se sabe</h4>
        <p>{card.known}</p>
      </div>
      <div>
        <h4 className="text-sm font-medium text-[#5b4a66]">Cómo anotarlo</h4>
        <p>{card.howToRecord}</p>
      </div>
      <label className="flex min-h-11 items-start gap-3">
        <Checkbox
          className="mt-1"
          checked={checked}
          disabled={!checked && selected.length >= MAX_QUESTIONS}
          onCheckedChange={() => update((current) => ({ ...current, brief: toggleQuestion(current.brief, card.question.id) }))}
        />
        <span>
          Añadir a mis preguntas: «{card.question.text}»
          {!checked && selected.length >= MAX_QUESTIONS && <span className="block text-sm text-[#5b4a66]">Ya tienes {MAX_QUESTIONS} preguntas. Quita una en tu resumen.</span>}
        </span>
      </label>
      <div className="text-sm">
        <h4 className="font-medium">Fuentes</h4>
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
  );
};

const GROUP_IDS = Object.keys(LIBRARY_GROUPS) as LibraryGroupId[];

export const LibraryScreen = () => {
  const [group, setGroup] = useState<LibraryGroupId | 'all'>('all');
  const groups = group === 'all' ? GROUP_IDS : [group];

  return (
    <>
      <div className="space-y-2">
        <ScreenTitle>Biblioteca de cambios</ScreenTitle>
        <p>Cambios que se comentan en la transición, con lo que dice la evidencia y una pregunta que puedes llevar a tu consulta.</p>
        <p className="text-sm text-[#5b4a66]">{LIBRARY_DISCLAIMER}</p>
      </div>

      <details className="rounded-2xl border border-[#eedff2] bg-white p-4">
        <summary className="cursor-pointer font-medium">Qué significan las etiquetas de evidencia</summary>
        <dl className="mt-3 space-y-2">
          {(Object.keys(EVIDENCE_LABELS) as EvidenceLabel[]).map((label) => (
            <div key={label}>
              <dt>
                <LabelTag label={label} />
              </dt>
              <dd className="mt-1">{EVIDENCE_LABELS[label].meaning}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-[#5b4a66]">{LABEL_DISCLAIMER}</p>
      </details>

      <div role="group" aria-label="Filtrar por tema" className="flex flex-wrap gap-2">
        {(['all', ...GROUP_IDS] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={group === id}
            onClick={() => setGroup(id)}
            className={`min-h-11 rounded-full border px-4 text-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-[#35263f] ${
              group === id ? 'border-[#35263f] bg-[#35263f] text-white' : 'border-[#d9c6e0] bg-white text-[#35263f]'
            }`}
          >
            {id === 'all' ? 'Todos' : LIBRARY_GROUPS[id]}
          </button>
        ))}
      </div>

      {groups.map((id) => (
        <section key={id} aria-labelledby={`group-${id}`} className="space-y-3">
          <h2 id={`group-${id}`} className="text-xl font-semibold">
            {LIBRARY_GROUPS[id]}
          </h2>
          {LIBRARY_CARDS.filter((card) => card.group === id).map((card) => (
            <Card key={card.id} card={card} />
          ))}
        </section>
      ))}

      <ActionLink to={path('resumen')}>Ver mi resumen</ActionLink>
    </>
  );
};
