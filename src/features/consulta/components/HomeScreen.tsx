import React from 'react';
import { periodFor } from '../summary';
import { useConsulta } from '../store';
import { ActionLink, ScreenTitle } from './ui';
import { path } from '../flag';

export const HomeScreen = () => {
  const { data, todayKey } = useConsulta();
  const logged = periodFor(data.entries, todayKey).entries.length;
  const loggedToday = data.entries.some((entry) => entry.dateKey === todayKey);

  return (
    <>
      <div className="space-y-2">
        <ScreenTitle>Prepara tu consulta</ScreenTitle>
        <p>Anota cómo estás y prepara lo que quieres contar a tu profesional sanitario. Todo es opcional.</p>
        <p className="text-sm text-[#5b4a66]">Días con registro en los últimos 14 días: {logged}.</p>
      </div>
      <nav aria-label="Opciones de consulta" className="grid gap-3">
        <ActionLink to={path('registro')} primary>
          {loggedToday ? 'Editar el registro de hoy' : 'Registro rápido de hoy'}
        </ActionLink>
        <ActionLink to={path('prepara')}>Prepara tu próxima consulta</ActionLink>
        <ActionLink to={path('resumen')}>Ver mi resumen para la consulta</ActionLink>
        <ActionLink to={path('cronologia')}>Mis últimos 14 días</ActionLink>
        <ActionLink to={path('opciones')}>Ánimo y opciones de cuidado</ActionLink>
        <ActionLink to={path('biblioteca')}>Biblioteca de cambios</ActionLink>
      </nav>
    </>
  );
};
