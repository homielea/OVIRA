import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { addActivityToBrief, choose, completedSteps, emptyActivity, goToStep, nextStep, previousStep } from '../activity';
import { CONCERNS, EXAMPLES, MAX_QUESTIONS, QUESTIONS } from '../content';
import { useConsulta } from '../store';
import type { ActivityState, ActivityStep } from '../types';
import { ActionLink, ChoiceGroup, Confirm, ScreenTitle } from './ui';
import { path } from '../flag';
import { questionText } from '../questions';

const STEP_TITLES: Record<Exclude<ActivityStep, 'preview'>, string> = {
  concern: 'Elige qué quieres comentar',
  example: 'Elige un ejemplo de cuándo te afectó',
  question: 'Elige una pregunta',
};

const toOptions = (record: Record<string, string>) => Object.entries(record).map(([value, label]) => ({ value, label }));

type AddMessage = 'added' | 'already' | 'cap' | 'failed' | null;

export const ActivityScreen = () => {
  const { data, update } = useConsulta();
  const activity = data.activity;
  const done = completedSteps(activity);
  const [message, setMessage] = useState<AddMessage>(null);

  const setActivity = (change: (current: ActivityState) => ActivityState) => {
    setMessage(null);
    update((current) => ({ ...current, activity: change(current.activity) }));
  };

  const addToBrief = () => {
    let outcome: AddMessage = 'failed';
    const result = update((current) => {
      const added = addActivityToBrief(current.brief, current.activity);
      outcome = added.questionCapReached ? 'cap' : added.added.length ? 'added' : 'already';
      return { ...current, brief: added.brief };
    });
    setMessage(result.ok ? outcome : 'failed');
  };

  const stepList = (['concern', 'example', 'question'] as const).map((step, index) => (
    <li key={step} className="flex items-center gap-2">
      <span
        aria-hidden
        className={`flex h-6 w-6 items-center justify-center rounded-full border ${done[step] ? 'border-[#35263f] bg-[#35263f] text-white' : 'border-[#d9c6e0]'}`}
      >
        {done[step] ? <Check className="h-4 w-4" /> : index + 1}
      </span>
      <Button variant="link" className="h-auto p-0 text-left text-[#30243c]" aria-current={activity.step === step ? 'step' : undefined} onClick={() => setActivity((current) => goToStep(current, step))}>
        {STEP_TITLES[step]}
      </Button>
      <span className="sr-only">{done[step] ? ', completado' : ', pendiente'}</span>
    </li>
  ));

  const step = activity.step;

  return (
    <>
      <div className="space-y-2">
        <ScreenTitle>Prepara tu próxima consulta</ScreenTitle>
        <p>Unos dos minutos. Puedes saltar pasos, salir y volver cuando quieras: guardamos dónde lo dejaste en este dispositivo.</p>
      </div>
      <nav aria-label="Pasos de la actividad">
        <ol className="space-y-2">{stepList}</ol>
      </nav>

      {step === 'concern' && (
        <ChoiceGroup
          legend={STEP_TITLES.concern}
          options={toOptions(CONCERNS)}
          value={activity.concernId}
          clearLabel="Quitar selección"
          onChange={(value) => setActivity((current) => choose(current, 'concernId', value))}
        />
      )}
      {step === 'example' && (
        <ChoiceGroup
          legend={STEP_TITLES.example}
          options={toOptions(EXAMPLES)}
          value={activity.exampleId}
          clearLabel="Quitar selección"
          onChange={(value) => setActivity((current) => choose(current, 'exampleId', value))}
        />
      )}
      {step === 'question' && (
        <ChoiceGroup
          legend={STEP_TITLES.question}
          options={QUESTIONS.map((question) => ({ value: question.id, label: question.text }))}
          value={activity.questionId}
          clearLabel="Quitar selección"
          onChange={(value) => setActivity((current) => choose(current, 'questionId', value))}
        />
      )}
      {step === 'preview' && (
        <section aria-labelledby="activity-preview" className="space-y-3 rounded-2xl border border-[#eedff2] bg-white p-4">
          <h2 id="activity-preview" className="font-semibold">
            Lo que has preparado
          </h2>
          <dl className="space-y-2">
            <dt className="text-sm text-[#5b4a66]">Lo que quieres comentar</dt>
            <dd>{activity.concernId ? CONCERNS[activity.concernId] : 'Sin elegir'}</dd>
            <dt className="text-sm text-[#5b4a66]">Un ejemplo</dt>
            <dd>{activity.exampleId ? EXAMPLES[activity.exampleId] : 'Sin elegir'}</dd>
            <dt className="text-sm text-[#5b4a66]">Tu pregunta</dt>
            <dd>{activity.questionId ? questionText(activity.questionId) : 'Sin elegir'}</dd>
          </dl>
          {activity.concernId || activity.questionId ? (
            <Button className="min-h-12 w-full bg-[#35263f] hover:bg-[#4a3757]" onClick={addToBrief}>
              Añadir a mi resumen
            </Button>
          ) : (
            <p>Elige al menos qué quieres comentar o una pregunta para añadirlo a tu resumen.</p>
          )}
          <div aria-live="polite">
            {message === 'added' && <p>Añadido a tu resumen.</p>}
            {message === 'already' && <p>Ya estaba en tu resumen.</p>}
            {message === 'cap' && (
              <p>
                Tu resumen ya tiene {MAX_QUESTIONS} preguntas, así que no hemos añadido esta. Quita una en el resumen si quieres incluirla.
              </p>
            )}
            {message === 'failed' && <p role="alert">No se ha podido guardar en este dispositivo.</p>}
          </div>
          <ActionLink to={path('resumen')}>Ver mi resumen</ActionLink>
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        {step !== 'concern' && (
          <Button variant="outline" className="min-h-11" onClick={() => setActivity((current) => goToStep(current, previousStep(current.step)))}>
            Atrás
          </Button>
        )}
        {step !== 'preview' && (
          <>
            <Button variant="outline" className="min-h-11" onClick={() => setActivity((current) => goToStep(current, nextStep(current.step)))}>
              Saltar este paso
            </Button>
            <Button className="min-h-11 bg-[#35263f] hover:bg-[#4a3757]" onClick={() => setActivity((current) => goToStep(current, nextStep(current.step)))}>
              Siguiente
            </Button>
          </>
        )}
      </div>
      <div className="flex flex-wrap gap-3 border-t border-[#eedff2] pt-4">
        <ActionLink to={path()}>Guardar y salir</ActionLink>
        <Confirm
          trigger={
            <Button variant="ghost" className="min-h-11">
              Empezar de nuevo
            </Button>
          }
          title="¿Empezar de nuevo?"
          description="Se borrarán tus elecciones en esta actividad. Lo que ya añadiste a tu resumen se queda allí hasta que lo quites."
          confirmLabel="Empezar de nuevo"
          onConfirm={() => setActivity(() => emptyActivity())}
        />
      </div>
    </>
  );
};
