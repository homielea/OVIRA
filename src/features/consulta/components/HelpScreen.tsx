import React, { useEffect, useRef, useState } from 'react';
import { Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CARE_COUNTRIES, HELP_PACKS } from '../content';
import { useConsulta } from '../store';
import type { CareCountry } from '../types';
import { ChoiceGroup, DraftBadge, ScreenTitle } from './ui';

const CallLink = ({ tel, label, prominent = false }: { tel: string; label: string; prominent?: boolean }) => (
  <a
    href={`tel:${tel}`}
    className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl px-4 py-3 font-semibold focus:outline-none focus-visible:ring-4 focus-visible:ring-[#35263f] ${
      prominent ? 'bg-[#b3261e] text-lg text-white' : 'border border-[#b3261e] bg-white text-[#8c1d18]'
    }`}
  >
    <Phone aria-hidden className="h-5 w-5" />
    {label}
  </a>
);

export const HelpScreen = () => {
  const { data, update } = useConsulta();
  const [danger, setDanger] = useState(false);
  const emergencyRef = useRef<HTMLDivElement>(null);
  const pack = HELP_PACKS[data.careCountry] ?? HELP_PACKS.unknown;

  useEffect(() => {
    if (danger) emergencyRef.current?.focus();
  }, [danger]);

  return (
    <>
      <div className="space-y-2">
        <ScreenTitle>Busca ayuda ahora</ScreenTitle>
        <p className="font-medium">Nadie revisa lo que anotas en Ovira. Si necesitas ayuda, usa estas opciones.</p>
        <DraftBadge />
      </div>

      {danger ? (
        <div ref={emergencyRef} tabIndex={-1} role="alert" className="space-y-3 rounded-2xl border-2 border-[#b3261e] bg-white p-4 outline-none">
          <p className="text-lg font-semibold">{pack.emergency.instruction}</p>
          {pack.emergency.tel ? <CallLink tel={pack.emergency.tel} label={pack.emergency.label} prominent /> : <p className="text-lg">{pack.emergency.label}.</p>}
        </div>
      ) : (
        <Button className="min-h-14 w-full whitespace-normal bg-[#b3261e] text-base hover:bg-[#8c1d18]" onClick={() => setDanger(true)}>
          Puede que esté en peligro ahora mismo
        </Button>
      )}

      <section aria-labelledby="help-options" className="space-y-3 rounded-2xl border border-[#eedff2] bg-white p-4">
        <h2 id="help-options" className="font-semibold">
          Otras formas de pedir ayuda
        </h2>
        {!danger && (pack.emergency.tel ? <CallLink tel={pack.emergency.tel} label={pack.emergency.label} /> : <p>{pack.emergency.instruction}</p>)}
        {pack.crisisLine && (
          <div className="space-y-2">
            <p>{pack.crisisLine.description}</p>
            <CallLink tel={pack.crisisLine.tel} label={pack.crisisLine.label} />
            <a href={pack.crisisLine.source.url} target="_blank" rel="noreferrer noopener" className="block text-sm underline">
              Fuente: {pack.crisisLine.source.label}
            </a>
          </div>
        )}
        <p>{pack.appointment}</p>
      </section>

      <ChoiceGroup
        legend="¿En qué país recibes atención sanitaria?"
        hint="No usamos tu ubicación. Cambia esto si estás en otro país."
        options={Object.entries(CARE_COUNTRIES).map(([value, label]) => ({ value, label }))}
        value={data.careCountry}
        clearLabel="No lo sé"
        onChange={(value) => update((current) => ({ ...current, careCountry: (value as CareCountry) ?? 'unknown' }))}
      />
    </>
  );
};
