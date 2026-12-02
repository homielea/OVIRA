import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { removeFocus, toggleHidden, toggleQuestion } from '../activity';
import { MAX_QUESTIONS, QUESTIONS } from '../content';
import { ALL_QUESTIONS } from '../questions';
import { useConsulta } from '../store';
import { briefToText, buildBrief } from '../summary';
import { ActionLink, Confirm, ScreenTitle } from './ui';
import { path } from '../flag';

type ExportStatus = 'idle' | 'copied' | 'copy-failed' | 'save-failed';

export const BriefScreen = () => {
  const { data, todayKey, update } = useConsulta();
  const [status, setStatus] = useState<ExportStatus>('idle');
  const brief = buildBrief(data, todayKey);
  const hidden = data.brief.hidden;
  const text = briefToText(brief, hidden);
  const selected = data.brief.questionIds;

  const change = (next: Parameters<typeof update>[0]) => {
    setStatus(update(next).ok ? 'idle' : 'save-failed');
  };

  if (!data.entries.length) {
    return (
      <>
        <ScreenTitle>Resumen para tu consulta</ScreenTitle>
        <p>Cuando guardes tu primer registro podrás ver aquí un resumen para tu consulta.</p>
        <ActionLink to={path('registro')} primary>
          Hacer un registro rápido
        </ActionLink>
      </>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      setStatus('copy-failed');
    }
  };

  return (
    <>
      <div className="space-y-2 print:hidden">
        <ScreenTitle>Resumen para tu consulta</ScreenTitle>
        <p>Elige qué incluir. La vista previa muestra exactamente lo que se copiará o imprimirá. Nada se envía automáticamente.</p>
      </div>

      <section aria-labelledby="questions-title" className="space-y-3 rounded-2xl border border-[#eedff2] bg-white p-4 print:hidden">
        <h2 id="questions-title" className="font-semibold">
          Mis preguntas ({selected.length} de {MAX_QUESTIONS})
        </h2>
        {selected.length >= MAX_QUESTIONS && <p className="text-sm text-[#5b4a66]">Has elegido {MAX_QUESTIONS} preguntas. Quita una para elegir otra.</p>}
        <ul className="space-y-2">
          {[...QUESTIONS, ...ALL_QUESTIONS.filter((question) => selected.includes(question.id) && !QUESTIONS.includes(question))].map((question) => {
            const checked = selected.includes(question.id);
            return (
              <li key={question.id}>
                <label className="flex min-h-11 items-start gap-3">
                  <Checkbox
                    className="mt-1"
                    checked={checked}
                    disabled={!checked && selected.length >= MAX_QUESTIONS}
                    onCheckedChange={() => change((current) => ({ ...current, brief: toggleQuestion(current.brief, question.id) }))}
                  />
                  <span>{question.text}</span>
                </label>
              </li>
            );
          })}
        </ul>
        <ActionLink to={path('prepara')}>Prepara tu próxima consulta</ActionLink>
        {data.brief.focus && (
          <Button variant="link" className="h-auto p-0" onClick={() => change((current) => ({ ...current, brief: removeFocus(current.brief) }))}>
            Quitar «Lo que quiero comentar» del resumen
          </Button>
        )}
      </section>

      <section aria-labelledby="hide-title" className="space-y-3 rounded-2xl border border-[#eedff2] bg-white p-4 print:hidden">
        <h2 id="hide-title" className="font-semibold">
          Qué mostrar
        </h2>
        <p className="text-sm text-[#5b4a66]">Oculta lo que no quieras compartir antes de copiar o imprimir.</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {brief.sections.map((section) => (
            <li key={section.id}>
              <label className="flex min-h-11 items-center gap-3">
                <Checkbox
                  checked={!hidden.includes(section.id)}
                  onCheckedChange={() => change((current) => ({ ...current, brief: toggleHidden(current.brief, section.id) }))}
                />
                <span>{section.title}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="preview-title" className="space-y-3">
        <h2 id="preview-title" className="font-semibold print:hidden">
          Vista previa
        </h2>
        <pre data-testid="brief-preview" className="whitespace-pre-wrap rounded-2xl border border-[#d9c6e0] bg-white p-4 font-sans text-sm leading-relaxed print:border-0 print:p-0 print:text-base">
          {text}
        </pre>
      </section>

      <div className="flex flex-wrap gap-3 print:hidden">
        <Confirm
          trigger={<Button className="min-h-12 flex-1 bg-[#35263f] hover:bg-[#4a3757]">Copiar resumen</Button>}
          title="¿Copiar este resumen?"
          description="Contiene información de salud. Se copiará exactamente lo que ves en la vista previa al portapapeles de este dispositivo. No se envía a nadie."
          confirmLabel="Copiar"
          onConfirm={copy}
        />
        <Confirm
          trigger={
            <Button variant="outline" className="min-h-12 flex-1">
              Imprimir resumen
            </Button>
          }
          title="¿Imprimir este resumen?"
          description="Contiene información de salud. Se imprimirá exactamente lo que ves en la vista previa."
          confirmLabel="Imprimir"
          onConfirm={() => window.print()}
        />
      </div>
      <div aria-live="polite" className="print:hidden">
        {status === 'copied' && <p>Resumen copiado.</p>}
        {status === 'copy-failed' && <p role="alert">No se ha podido copiar. Puedes seleccionar el texto de la vista previa.</p>}
        {status === 'save-failed' && <p role="alert">No se ha podido guardar el cambio en este dispositivo.</p>}
      </div>
    </>
  );
};
