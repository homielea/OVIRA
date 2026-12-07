export type WeatherId = 'sunny' | 'foggy' | 'stormy' | 'low';
export type Entry = { weather: WeatherId; note: string; date: string };

const KEY = 'ovira-inner-weather-v1';
const LEGACY: Record<string, WeatherId> = { Sunny: 'sunny', Foggy: 'foggy', Stormy: 'stormy', 'Low battery': 'low' };
const IDS: WeatherId[] = ['sunny', 'foggy', 'stormy', 'low'];

const toId = (value: unknown): WeatherId | undefined => {
  if (typeof value !== 'string') return undefined;
  if ((IDS as string[]).includes(value)) return value as WeatherId;
  return LEGACY[value];
};

export const normalize = (raw: unknown): Entry[] =>
  (Array.isArray(raw) ? raw : []).flatMap((item) => {
    const weather = toId(item?.weather);
    if (!weather) return [];
    return [{ weather, note: typeof item.note === 'string' ? item.note : '', date: typeof item.date === 'string' ? item.date : '' }];
  });

export const loadEntries = (storage: Storage = localStorage): Entry[] => {
  try {
    return normalize(JSON.parse(storage.getItem(KEY) || '[]'));
  } catch {
    return [];
  }
};

export const saveEntries = (entries: Entry[], storage: Storage = localStorage) => {
  try {
    storage.setItem(KEY, JSON.stringify(entries));
  } catch {
    /* storage unavailable: keep in memory only */
  }
};

export const clearEntries = (storage: Storage = localStorage) => {
  try {
    storage.removeItem(KEY);
  } catch {
    /* ignore */
  }
};
