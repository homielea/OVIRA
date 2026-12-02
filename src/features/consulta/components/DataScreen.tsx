import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FIXTURES } from '../fixtures';
import { useConsulta } from '../store';
import { Confirm, ScreenTitle } from './ui';

export const DataScreen = () => {
  const { data, todayKey, update, eraseAll } = useConsulta();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <>
      <ScreenTitle>Tus datos y privacidad</ScreenTitle>
      <section className="space-y-3 rounded-2xl border border-[#eedff2] bg-white p-4">
        <p>Tus registros, tu resumen y tus respuestas se guardan solo en este navegador, en este dispositivo. No se envían a Ovira ni a otras empresas.</p>
        <p>Se guardan sin cifrar. Cualquier persona que use este dispositivo y este navegador podría verlos. Si compartes el dispositivo, borra tus datos al terminar.</p>
        <p>Si borras los datos del navegador, también se borran tus registros.</p>
        <p className="text-sm text-[#5b4a66]">Registros guardados: {data.entries.length}.</p>
      </section>
      <Confirm
        trigger={
          <Button variant="outline" className="min-h-12 w-full border-[#b3261e] text-[#8c1d18]">
            Borrar todos mis datos
          </Button>
        }
        title="¿Borrar todos tus datos?"
        description="Se borrarán de este dispositivo todos tus registros, antecedentes, preguntas y el progreso de la actividad. No se puede deshacer."
        confirmLabel="Borrar todo"
        onConfirm={() => setMessage(eraseAll() ? 'Hemos borrado todos tus datos de este dispositivo.' : 'No se han podido borrar los datos.')}
      />
      <section className="space-y-2 rounded-2xl border border-dashed border-[#d9c6e0] p-4">
        <h2 className="font-semibold">Solo para pruebas internas</h2>
        <p className="text-sm">Carga registros ficticios de los últimos 14 días. Sustituye tus datos actuales.</p>
        <Confirm
          trigger={
            <Button variant="outline" className="min-h-11">
              Cargar datos sintéticos de ejemplo
            </Button>
          }
          title="¿Cargar datos sintéticos?"
          description="Se sustituirán los datos de este dispositivo por registros ficticios."
          confirmLabel="Cargar"
          onConfirm={() => setMessage(update(() => FIXTURES.baseline(todayKey)).ok ? 'Datos sintéticos cargados.' : 'No se han podido cargar.')}
        />
      </section>
      <p aria-live="polite">{message}</p>
    </>
  );
};
