import React, { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LifeBuoy } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { path } from '../flag';

export const ScreenTitle = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const { key } = useLocation();
  useEffect(() => {
    if (key !== 'default') ref.current?.focus();
  }, [key]);
  return (
    <h1 ref={ref} tabIndex={-1} className="text-2xl font-semibold text-[#35263f] outline-none sm:text-3xl">
      {children}
    </h1>
  );
};

export const HelpLink = () => (
  <Link
    to={path('ayuda')}
    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#b3261e] px-4 py-2 text-sm font-semibold text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-[#35263f]"
  >
    <LifeBuoy aria-hidden className="h-4 w-4" />
    Busca ayuda ahora
  </Link>
);

export const Layout = ({ children }: { children: ReactNode }) => (
  <div lang="es" className="min-h-screen bg-[#fff8f2] text-[#30243c]">
    <header className="border-b border-[#eedff2] bg-white/80 print:hidden">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to={path()} className="rounded text-lg font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#35263f]">
          ovira <span className="text-[#c2493f]">✳</span> <span className="font-normal">consulta</span>
        </Link>
        <HelpLink />
      </div>
      <p className="bg-[#eedff2] px-4 py-1 text-center text-xs">Prototipo interno · datos sintéticos · textos clínicos en borrador sin revisar</p>
    </header>
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-6">{children}</main>
    <footer className="mx-auto max-w-2xl px-4 pb-8 text-xs text-[#5b4a66] print:hidden">
      Tus datos se guardan solo en este navegador. Ovira no diagnostica ni recomienda tratamientos.{' '}
      <Link to={path('datos')} className="underline">
        Tus datos y privacidad
      </Link>
    </footer>
  </div>
);

type Option = { value: string; label: string };

type ChoiceGroupProps = {
  legend: string;
  hint?: string;
  options: Option[];
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  clearLabel?: string;
};

export const ChoiceGroup = ({ legend, hint, options, value, onChange, clearLabel = 'Quitar respuesta' }: ChoiceGroupProps) => {
  const id = useId();
  return (
    <fieldset className="space-y-3 rounded-2xl border border-[#eedff2] bg-white p-4">
      <legend id={`${id}-legend`} className="px-1 text-base font-medium">
        {legend}
      </legend>
      {hint && <p className="text-sm text-[#5b4a66]">{hint}</p>}
      <RadioGroup aria-labelledby={`${id}-legend`} value={value ?? ''} onValueChange={(next) => onChange(next)} className="gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            htmlFor={`${id}-${option.value}`}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[#eedff2] px-3 py-2 has-[[data-state=checked]]:border-[#c2493f] has-[[data-state=checked]]:bg-[#fff1ee]"
          >
            <RadioGroupItem id={`${id}-${option.value}`} value={option.value} />
            <span>{option.label}</span>
          </label>
        ))}
      </RadioGroup>
      {value !== undefined && (
        <Button type="button" variant="link" className="h-auto p-0 text-sm text-[#5b4a66]" onClick={() => onChange(undefined)}>
          {clearLabel}
        </Button>
      )}
    </fieldset>
  );
};

type ConfirmProps = {
  trigger: ReactNode;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
};

export const Confirm = ({ trigger, title, description, confirmLabel, onConfirm }: ConfirmProps) => (
  <AlertDialog>
    <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
    <AlertDialogContent lang="es">
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription asChild>
          <div>{description}</div>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancelar</AlertDialogCancel>
        <AlertDialogAction onClick={onConfirm}>{confirmLabel}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export const DraftBadge = () => (
  <span className="inline-block rounded-full bg-[#fff1c2] px-2 py-0.5 text-xs font-medium text-[#5c4300]">Borrador interno · pendiente de revisión clínica</span>
);

export const ActionLink = ({ to, children, primary = false }: { to: string; children: ReactNode; primary?: boolean }) => (
  <Link
    to={to}
    className={`flex min-h-12 items-center justify-center rounded-2xl px-4 py-3 text-center font-medium focus:outline-none focus-visible:ring-4 focus-visible:ring-[#35263f] ${
      primary ? 'bg-[#35263f] text-white' : 'border border-[#d9c6e0] bg-white text-[#35263f]'
    }`}
  >
    {children}
  </Link>
);
