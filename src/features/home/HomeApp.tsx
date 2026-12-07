import React, { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BatteryLow, CloudFog, CloudLightning, LifeBuoy, Sun } from 'lucide-react';
import { CONSULTA_PATH, isConsultaEnabled } from '../consulta/flag';
import { Card, Eyebrow, FooterNote, Headline, Wordmark } from './Brand';
import { clearEntries, loadEntries, saveEntries } from './storage';
import type { Entry, WeatherId } from './storage';

type Weather = { id: WeatherId; label: string; Icon: LucideIcon; tip: string; help: string };

export const WEATHERS: Weather[] = [
  { id: 'sunny', label: 'Despejado', Icon: Sun, tip: 'Disfruta este buen momento.', help: 'compartir este buen momento' },
  { id: 'foggy', label: 'Nublado', Icon: CloudFog, tip: 'Elige una sola prioridad y tómate un respiro.', help: 'un poco de paciencia y que me preguntes con cariño' },
  { id: 'stormy', label: 'Tormenta', Icon: CloudLightning, tip: 'Pide apoyo si lo necesitas. No tienes que poder con todo.', help: 'calma, escucha y nada de prisas' },
  { id: 'low', label: 'Sin batería', Icon: BatteryLow, tip: 'Haz sitio para descansar.', help: 'que me dejes descansar y me eches una mano en casa' },
];

const weatherFor = (id: WeatherId | undefined) => WEATHERS.find((w) => w.id === id);

type Tab = 'hoy' | 'aprender' | 'pareja' | 'dias';
const TABS: { id: Tab; label: string }[] = [
  { id: 'hoy', label: 'Hoy' },
  { id: 'aprender', label: 'Aprender' },
  { id: 'pareja', label: 'Pareja' },
  { id: 'dias', label: 'Mis días' },
];

const todayLabel = () => new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

export default function HomeApp() {
  const consulta = isConsultaEnabled();
  const [tab, setTab] = useState<Tab>('hoy');
  const [entries, setEntries] = useState<Entry[]>(loadEntries);
  const [weather, setWeather] = useState<WeatherId | undefined>();
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const latest = weatherFor(weather ?? entries[0]?.weather);

  const save = () => {
    if (!weather) return;
    const next = [{ weather, note: note.trim(), date: todayLabel() }, ...entries];
    saveEntries(next);
    setEntries(next);
    setNote('');
    setSaved(true);
  };

  return (
    <div lang="es" className="min-h-screen bg-ovira-cream font-display text-ovira-ink">
      <header className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 border-b border-ovira-line px-4 py-5">
        <Wordmark to="/mvp" />
        {consulta ? (
          <Link
            to={`${CONSULTA_PATH}/ayuda`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#b3261e] px-4 py-2 text-sm font-semibold text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-ovira-ink"
          >
            <LifeBuoy aria-hidden className="h-4 w-4" />
            Busca ayuda ahora
          </Link>
        ) : (
          <p className="text-xs text-ovira-muted">Un poco más tú, cada día.</p>
        )}
      </header>

      <nav aria-label="Secciones" className="mx-auto flex max-w-2xl gap-1 overflow-x-auto px-4 pt-5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => setTab(t.id)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-ovira-ink ${
              tab === t.id ? 'bg-ovira-ink text-white' : 'text-ovira-ink hover:bg-ovira-lilac'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="mx-auto max-w-2xl space-y-8 px-4 py-10">
        {tab === 'hoy' && (
          <>
            <div className="space-y-4">
              <Eyebrow>Tu momento del día</Eyebrow>
              <Headline accent="interior?">¿Cómo está tu tiempo</Headline>
              <p className="text-lg text-ovira-muted">Fíjate en cómo te sientes, sin juzgarte.</p>
            </div>
            <fieldset className="space-y-3">
              <legend className="sr-only">Mi tiempo interior hoy</legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {WEATHERS.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={weather === id}
                    onClick={() => {
                      setWeather(id);
                      setSaved(false);
                    }}
                    className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-3xl bg-white p-4 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-ovira-ink ${
                      weather === id ? 'ring-2 ring-ovira-coral' : ''
                    }`}
                  >
                    <Icon aria-hidden className="h-7 w-7 text-ovira-coral" />
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block space-y-2">
              <span className="text-sm text-ovira-muted">¿Algo más en mente? (opcional)</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="block w-full rounded-2xl border border-ovira-line bg-white p-4 text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-ovira-ink"
              />
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                disabled={!weather}
                onClick={save}
                className="min-h-12 rounded-full bg-ovira-ink px-6 font-semibold text-white disabled:bg-[#8e8496] focus:outline-none focus-visible:ring-4 focus-visible:ring-ovira-coral"
              >
                Guardar mi registro →
              </button>
              <p role="status" className="text-sm text-ovira-muted">
                {saved ? 'Guardado. Lo verás en Mis días.' : !weather ? 'Elige cómo te sientes para guardar.' : ''}
              </p>
            </div>
            {latest && (
              <Card title="Un momento de claridad">
                <p className="text-lg">{latest.tip}</p>
              </Card>
            )}
            {consulta && (
              <Card title="¿Tienes cita pronto?">
                <p>Anota tus síntomas con más detalle y prepara lo que quieres contar a tu médica o matrona.</p>
                <Link
                  to={CONSULTA_PATH}
                  className="inline-flex min-h-12 items-center rounded-full bg-ovira-coral-deep px-6 font-semibold text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-ovira-ink"
                >
                  Prepara tu consulta
                </Link>
              </Card>
            )}
          </>
        )}

        {tab === 'aprender' && (
          <>
            <div className="space-y-4">
              <Eyebrow>Sin vergüenza, solo conocimiento</Eyebrow>
              <Headline accent="curiosear.">Vamos a</Headline>
              <p className="text-sm text-ovira-muted">Contenido educativo en borrador, pendiente de revisión profesional.</p>
            </div>
            <Card title="Más que sofocos">
              <p>
                La perimenopausia puede afectar al sueño, al ánimo, a la concentración y a la regla. Cada persona lo vive distinto, y otros problemas de
                salud pueden dar síntomas parecidos.
              </p>
            </Card>
            <Card title="Hay opciones">
              <p>Habla con tu médica, médico o matrona sobre tus síntomas y los tratamientos con evidencia. Esta app no diagnostica ni recomienda tratamientos.</p>
            </Card>
            {consulta && (
              <Card title="Ánimo y menopausia">
                <p>Qué se sabe del ánimo bajo en esta etapa y qué preguntar en tu consulta.</p>
                <Link to={`${CONSULTA_PATH}/opciones`} className="font-semibold text-ovira-ink underline">
                  Ánimo y opciones de cuidado →
                </Link>
              </Card>
            )}
          </>
        )}

        {tab === 'pareja' && <PartnerTab latest={latest} />}

        {tab === 'dias' && <DaysTab entries={entries} onClear={() => { clearEntries(); setEntries([]); }} />}
      </main>

      <FooterNote>Se guarda solo en este navegador · Prototipo educativo · No es consejo médico</FooterNote>
    </div>
  );
}

const PartnerTab = ({ latest }: { latest: Weather | undefined }) => {
  const [share, setShare] = useState(false);
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
  const text = latest ? `Mi tiempo interior: ${latest.label}. Lo que me ayudaría: ${latest.help}.` : '';
  const copy = () =>
    navigator.clipboard
      .writeText(text)
      .then(() => setCopied('done'))
      .catch(() => setCopied('failed'));

  return (
    <>
      <div className="space-y-4">
        <Eyebrow>Mejor juntos</Eyebrow>
        <Headline accent="entrar.">Déjales</Headline>
        <p className="text-lg text-ovira-muted">Tus notas privadas y tu historial nunca se comparten.</p>
      </div>
      {latest ? (
        <Card title={`Mi tiempo interior: ${latest.label}`}>
          <p className="text-lg">Lo que me ayudaría: {latest.help}.</p>
          <label className="flex min-h-11 items-center gap-3 text-ovira-ink">
            <input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} className="h-5 w-5" />
            Elijo compartir esta tarjeta.
          </label>
          <button
            type="button"
            disabled={!share}
            onClick={copy}
            className="min-h-12 rounded-full bg-ovira-ink px-6 font-semibold text-white disabled:bg-[#8e8496] focus:outline-none focus-visible:ring-4 focus-visible:ring-ovira-coral"
          >
            Copiar tarjeta para mi pareja →
          </button>
          <p role="status" className="text-sm">
            {copied === 'done' && 'Copiada. Pégala en WhatsApp o donde quieras.'}
            {copied === 'failed' && `No se pudo copiar. Selecciona el texto: "${text}"`}
          </p>
        </Card>
      ) : (
        <Card title="Primero, tu tiempo interior">
          <p>Guarda cómo te sientes en Hoy y aquí podrás preparar una tarjeta para tu pareja, si quieres.</p>
        </Card>
      )}
    </>
  );
};

const DaysTab = ({ entries, onClear }: { entries: Entry[]; onClear: () => void }) => {
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <Headline accent="días.">Mis</Headline>
      {entries.length === 0 ? (
        <p className="text-ovira-muted">Aún no hay registros. Cuando guardes tu tiempo interior en Hoy, aparecerá aquí, día a día.</p>
      ) : (
        <ul className="space-y-3">
          {entries.map((e, i) => {
            const w = weatherFor(e.weather);
            return (
              <li key={i} className="flex gap-4 rounded-3xl bg-white p-4">
                {w && <w.Icon aria-hidden className="mt-1 h-6 w-6 shrink-0 text-ovira-coral" />}
                <div>
                  <p className="font-semibold">
                    {e.date} · {w?.label ?? 'Sin dato'}
                  </p>
                  {e.note && <p className="text-ovira-muted">{e.note}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {entries.length > 0 &&
        (confirming ? (
          <div className="space-y-3 rounded-3xl bg-ovira-lilac p-5" role="alertdialog" aria-label="Confirmar borrado">
            <p>¿Seguro? Esto borra tus registros de este navegador y no se puede deshacer.</p>
            <div className="flex gap-3">
              <button type="button" onClick={() => { onClear(); setConfirming(false); }} className="min-h-11 rounded-full bg-ovira-ink px-5 font-semibold text-white">
                Sí, borrar
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="min-h-11 rounded-full px-5 font-semibold">
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className="min-h-11 rounded-full border border-ovira-ink px-5 font-semibold">
            Borrar mi historial
          </button>
        ))}
    </>
  );
};
