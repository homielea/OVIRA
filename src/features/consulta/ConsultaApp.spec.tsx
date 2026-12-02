import React from 'react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ConsultaApp from './ConsultaApp';
import { isConsultaEnabled } from './flag';
import { STORAGE_KEY } from './storage';

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(cleanup);

const memoryStorage = () => {
  const values = new Map<string, string>();
  let failNext = 0;
  let writes = 0;
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (failNext > 0) {
        failNext -= 1;
        throw new Error('QuotaExceededError');
      }
      writes += 1;
      values.set(key, value);
    },
    removeItem: (key: string) => void values.delete(key),
    failNextWrite: () => void (failNext = 1),
    writes: () => writes,
    read: () => JSON.parse(values.get(STORAGE_KEY) ?? 'null'),
  };
};

const renderAt = (url: string, storage = memoryStorage()) => {
  let next = 0;
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/consulta/*" element={<ConsultaApp storage={storage} now={() => new Date(2026, 11, 2, 0, 30)} createId={() => `id-${++next}`} />} />
      </Routes>
    </MemoryRouter>,
  );
  return { storage, user: userEvent.setup() };
};

const pick = async (user: ReturnType<typeof userEvent.setup>, group: string, option: string) =>
  user.click(within(screen.getByRole('radiogroup', { name: group })).getByRole('radio', { name: option }));

describe('check-in', () => {
  it('rejects an all-skipped entry without saving', async () => {
    const { storage, user } = renderAt('/consulta/registro');
    await pick(user, '¿Cómo ha estado tu ánimo hoy?', 'Prefiero no decirlo');
    await user.click(screen.getByRole('button', { name: 'Guardar registro' }));
    expect([screen.getByRole('alert').textContent, storage.writes()]).toEqual([
      'Responde al menos una pregunta sobre cómo estás o sobre el sangrado para guardar el registro.',
      0,
    ]);
  });

  it('keeps answers after a failed save and saves once on retry, using the local date', async () => {
    const { storage, user } = renderAt('/consulta/registro');
    await pick(user, '¿Cómo ha estado tu ánimo hoy?', 'Algo bajo');
    await pick(user, 'Sangrado o regla', 'No lo registro');
    storage.failNextWrite();
    await user.click(screen.getByRole('button', { name: 'Guardar registro' }));
    expect(screen.getByRole('alert').textContent).toContain('No hemos podido guardar');
    expect(screen.getByRole('radio', { name: 'Algo bajo' }).getAttribute('aria-checked')).toBe('true');

    await user.dblClick(screen.getByRole('button', { name: 'Guardar registro' }));
    expect(screen.getByRole('status').textContent).toContain('2 dic 2026');
    expect(storage.read().entries).toEqual([
      { id: expect.any(String), dateKey: '2026-12-02', mood: 'mild', bleeding: 'untracked', createdAt: expect.any(String), updatedAt: expect.any(String) },
    ]);
  });
});

describe('brief', () => {
  it('reflects edits and deletion of the only entry', async () => {
    const { user } = renderAt('/consulta/registro');
    await pick(user, '¿Has dormido mal?', 'Bastante mal');
    await user.click(screen.getByRole('button', { name: 'Guardar registro' }));
    await user.click(screen.getByRole('link', { name: 'Ver mi resumen para la consulta' }));
    expect(screen.getByTestId('brief-preview').textContent).toContain('Anoté que dormí mal 1 de 1 día con respuesta');


    const home = () => user.click(screen.getByRole('link', { name: /^ovira/ }));
    await home();
    await user.click(screen.getByRole('link', { name: 'Editar el registro de hoy' }));
    await pick(user, '¿Has dormido mal?', 'No, he dormido bien');
    await user.click(screen.getByRole('button', { name: 'Guardar registro' }));
    await user.click(screen.getByRole('link', { name: 'Ver mi resumen para la consulta' }));
    const edited = screen.getByTestId('brief-preview').textContent;

    await home();
    await user.click(screen.getByRole('link', { name: 'Editar el registro de hoy' }));
    await user.click(screen.getByRole('button', { name: 'Borrar este registro' }));
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Borrar' }));
    await home();
    await user.click(screen.getByRole('link', { name: 'Ver mi resumen para la consulta' }));
    expect([edited.includes('No anoté problemas de sueño: 0 de 1 día con respuesta.'), screen.getByText(/Cuando guardes tu primer registro/) !== null]).toEqual([
      true,
      true,
    ]);
  });

  it('asks for confirmation before copying and copies the redacted text', async () => {
    const storage = memoryStorage();
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        careCountry: 'ES',
        depressionHistory: 'yes',
        activity: { step: 'concern' },
        brief: { questionIds: [], hidden: ['history'] },
        entries: [{ id: 'a', dateKey: '2026-12-01', mood: 'moderate', createdAt: 't', updatedAt: 't' }],
      }),
    );
    const { user } = renderAt('/consulta/resumen', storage);
    const copied: string[] = [];
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text: string) => void copied.push(text) }, configurable: true });

    expect(screen.getByTestId('brief-preview').textContent).not.toContain('Antecedentes');
    await user.click(screen.getByRole('checkbox', { name: 'Ánimo' }));
    await user.click(screen.getByRole('button', { name: 'Copiar resumen' }));
    expect(copied).toEqual([]);
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Copiar' }));
    expect([copied.length, copied[0] === screen.getByTestId('brief-preview').textContent, copied[0].includes('Ánimo'), copied[0].includes('depresión')]).toEqual([
      1,
      true,
      false,
      false,
    ]);
  });
});

describe('timeline', () => {
  it('lets the user delete an entry and updates counts', async () => {
    const storage = memoryStorage();
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        careCountry: 'ES',
        activity: { step: 'concern' },
        brief: { questionIds: [], hidden: [] },
        entries: [{ id: 'a', dateKey: '2026-12-01', mood: 'none', createdAt: 't', updatedAt: 't' }],
      }),
    );
    const { user } = renderAt('/consulta/cronologia', storage);
    expect(screen.getByText(/Días con registro: 1 de 14/)).toBeTruthy();
    expect(screen.getByText('Sin ánimo bajo')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Borrar' }));
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Borrar' }));
    expect([screen.getByText(/Días con registro: 0 de 14/) !== null, storage.read().entries]).toEqual([true, []]);
  });
});

describe('Prepara tu próxima consulta', () => {
  it('resumes from the saved step, adds to the brief once and keeps it after reset', async () => {
    const storage = memoryStorage();
    const first = renderAt('/consulta/prepara', storage);
    await pick(first.user, 'Elige qué quieres comentar', 'Mi sueño');
    await first.user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await first.user.click(screen.getByRole('button', { name: 'Saltar este paso' }));
    cleanup();

    const resumed = renderAt('/consulta/prepara', storage);
    expect(screen.getByRole('radiogroup', { name: 'Elige una pregunta' })).toBeTruthy();
    await pick(resumed.user, 'Elige una pregunta', '¿Qué opciones hay para mejorar mi sueño?');
    await resumed.user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await resumed.user.click(screen.getByRole('button', { name: 'Añadir a mi resumen' }));
    expect(screen.getByText('Añadido a tu resumen.')).toBeTruthy();
    await resumed.user.click(screen.getByRole('button', { name: 'Añadir a mi resumen' }));
    expect(screen.getByText('Ya estaba en tu resumen.')).toBeTruthy();

    await resumed.user.click(screen.getByRole('button', { name: 'Empezar de nuevo' }));
    await resumed.user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Empezar de nuevo' }));
    expect([storage.read().activity, storage.read().brief]).toEqual([
      { step: 'concern' },
      { questionIds: ['q.sleep'], hidden: ['history'], focus: { concernId: 'c.sleep' } },
    ]);
  });
});

describe('evidence library', () => {
  it('filters by topic and adds a library question to the brief within the cap', async () => {
    const { storage, user } = renderAt('/consulta/biblioteca');
    await user.click(screen.getByRole('button', { name: 'Zona vaginal y urinaria' }));
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['Zona vaginal y urinaria']);

    await user.click(screen.getByRole('checkbox', { name: /He notado cambios al orinar/ }));
    expect(storage.read().brief.questionIds).toEqual(['lib.q.urinary']);

    await user.click(screen.getByRole('button', { name: 'Todos' }));
    await user.click(screen.getByRole('checkbox', { name: /Me cuesta conciliar el sueño/ }));
    await user.click(screen.getByRole('checkbox', { name: /Tengo sequedad vaginal/ }));
    expect(screen.getByRole('checkbox', { name: /Me duelen las articulaciones/ }).hasAttribute('disabled')).toBe(true);
  });

  it('shows a library question in the brief where it can be removed', async () => {
    const storage = memoryStorage();
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        careCountry: 'ES',
        activity: { step: 'concern' },
        brief: { questionIds: ['lib.q.achy-joints'], hidden: [] },
        entries: [{ id: 'a', dateKey: '2026-12-01', mood: 'none', createdAt: 't', updatedAt: 't' }],
      }),
    );
    const { user } = renderAt('/consulta/resumen', storage);
    expect(screen.getByTestId('brief-preview').textContent).toContain('1. Me duelen las articulaciones. ¿Qué opciones hay para mí?');
    await user.click(screen.getByRole('checkbox', { name: 'Me duelen las articulaciones. ¿Qué opciones hay para mí?' }));
    expect(storage.read().brief.questionIds).toEqual([]);
  });
});

describe('help', () => {
  it('shows the emergency call immediately after an explicit danger selection', async () => {
    const { user } = renderAt('/consulta/ayuda');
    await user.click(screen.getByRole('button', { name: 'Puede que esté en peligro ahora mismo' }));
    const alert = screen.getByRole('alert');
    expect([within(alert).getByRole('link', { name: 'Llamar al 112' }).getAttribute('href'), document.activeElement === alert]).toEqual(['tel:112', true]);
  });

  it('shows local guidance without a number when the care country is unknown', async () => {
    const { user } = renderAt('/consulta/ayuda');
    await pick(user, '¿En qué país recibes atención sanitaria?', 'Otro país o no lo sé');
    await user.click(screen.getByRole('button', { name: 'Puede que esté en peligro ahora mismo' }));
    expect([screen.queryByRole('link', { name: /112|024/ }), screen.getByRole('alert').textContent]).toEqual([
      null,
      'Si puedes estar en peligro inmediato, llama al número de emergencias del lugar donde estás.Contacta con los servicios de emergencia locales.',
    ]);
  });

  it('is reachable from the check-in and the brief', () => {
    renderAt('/consulta/registro');
    const fromCheckIn = screen.getByRole('link', { name: 'Busca ayuda ahora' }).getAttribute('href');
    cleanup();
    renderAt('/consulta/resumen');
    expect([fromCheckIn, screen.getByRole('link', { name: 'Busca ayuda ahora' }).getAttribute('href')]).toEqual(['/consulta/ayuda', '/consulta/ayuda']);
  });
});

describe('feature flag', () => {
  it('is off unless explicitly enabled', () => {
    expect([isConsultaEnabled({}), isConsultaEnabled({ VITE_FEATURE_CONSULTA: 'false' }), isConsultaEnabled({ VITE_FEATURE_CONSULTA: 'true' })]).toEqual([false, false, true]);
  });
});
