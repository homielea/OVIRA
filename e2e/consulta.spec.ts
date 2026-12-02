import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const SENSITIVE = ['Algo bajo', 'Bastante mal', '"mood"', '"bleeding"', 'dateKey', 'ovira.consulta', 'Mi ánimo', 'valoración de depresión'];

const watchTraffic = (page: Page) => {
  const leaks: string[] = [];
  page.on('request', (request) => {
    const payload = `${request.url()} ${request.postData() ?? ''}`;
    SENSITIVE.filter((marker) => payload.includes(marker)).forEach((marker) => leaks.push(`request ${request.url()}: ${marker}`));
  });
  page.on('console', (message) => {
    SENSITIVE.filter((marker) => message.text().includes(marker)).forEach((marker) => leaks.push(`console: ${marker}`));
  });
  return leaks;
};

const pick = (page: Page, group: string, option: string) =>
  page.getByRole('radiogroup', { name: group }).getByRole('radio', { name: option, exact: true }).click();

test('one synthetic check-in through Prepara tu próxima consulta to a copied brief', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const leaks = watchTraffic(page);

  await page.goto('/mvp');
  await page.getByRole('link', { name: 'Prepara tu consulta' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Prepara tu consulta');

  await page.getByRole('link', { name: 'Registro rápido de hoy' }).click();
  await pick(page, '¿Cómo ha estado tu ánimo hoy?', 'Algo bajo');
  await pick(page, '¿Has dormido mal?', 'Bastante mal');
  await pick(page, 'Sangrado o regla', 'No lo sé');
  await page.getByRole('button', { name: 'Guardar registro' }).click();
  await expect(page.getByRole('status')).toContainText('Hemos guardado tu registro');

  await page.getByRole('link', { name: 'Prepara tu próxima consulta' }).click();
  await pick(page, 'Elige qué quieres comentar', 'Mi ánimo');
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await pick(page, 'Elige un ejemplo de cuándo te afectó', 'En el trabajo o los estudios');
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await pick(page, 'Elige una pregunta', '¿Necesito una valoración de depresión?');
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.getByRole('button', { name: 'Añadir a mi resumen' }).click();
  await expect(page.getByText('Añadido a tu resumen.')).toBeVisible();
  await page.getByRole('link', { name: 'Ver mi resumen' }).click();

  const preview = page.getByTestId('brief-preview');
  await expect(preview).toContainText('Días con registro: 1 de 14.');
  await expect(preview).toContainText('Anoté ánimo bajo 1 de 1 día con respuesta');
  await expect(preview).toContainText('Lo que más me preocupa: mi ánimo.');
  await expect(preview).toContainText('1. ¿Necesito una valoración de depresión?');
  await expect(preview).toContainText('No establecen una causa ni un diagnóstico.');

  await page.getByRole('button', { name: 'Copiar resumen' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Copiar' }).click();
  await expect(page.getByText('Resumen copiado.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await preview.textContent());

  await page.reload();
  await expect(page.getByTestId('brief-preview')).toContainText('Días con registro: 1 de 14.');
  expect(leaks).toEqual([]);
});

test('help works offline after the first visit and back navigation returns to the check-in', async ({ page, context }) => {
  await page.goto('/consulta');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

  await context.setOffline(true);
  await page.goto('/consulta/registro');
  await pick(page, '¿Has sentido nervios o ansiedad?', 'No');
  await page.getByRole('button', { name: 'Guardar registro' }).click();
  await expect(page.getByRole('status')).toContainText('Hemos guardado');

  await page.goto('/consulta/registro');
  await page.getByRole('link', { name: 'Busca ayuda ahora' }).click();
  await page.getByRole('button', { name: 'Puede que esté en peligro ahora mismo' }).click();
  await expect(page.getByRole('alert').getByRole('link', { name: 'Llamar al 112' })).toHaveAttribute('href', 'tel:112');
  await expect(page.getByRole('link', { name: 'Llamar al 024' })).toHaveAttribute('href', 'tel:024');

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Editar registro');
  await page.reload();
  await expect(page.getByRole('radio', { name: 'No', exact: true }).first()).toHaveAttribute('aria-checked', 'true');
  await context.setOffline(false);
});

test('the help link is reachable by keyboard on load and after navigation', async ({ page }) => {
  const help = page.getByRole('link', { name: 'Busca ayuda ahora' });
  await page.goto('/consulta/resumen');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(help).toBeFocused();

  await page.goto('/consulta');
  await page.getByRole('link', { name: 'Registro rápido de hoy' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(help).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Busca ayuda ahora');
});

const SCREENS = ['', 'registro', 'cronologia', 'prepara', 'resumen', 'opciones', 'biblioteca', 'ayuda', 'datos'];

test('@layout screens fit small viewports and pass automated accessibility checks', async ({ page }) => {
  await page.goto('/consulta/datos');
  await page.getByRole('button', { name: 'Cargar datos sintéticos de ejemplo' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cargar' }).click();

  for (const screen of SCREENS) {
    await page.goto(`/consulta/${screen}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `horizontal overflow on /consulta/${screen}`).toBeLessThanOrEqual(0);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(
      results.violations.map((violation) => `${screen}: ${violation.id} (${violation.nodes.length})`),
      `axe violations on /consulta/${screen}`,
    ).toEqual([]);
  }
});
