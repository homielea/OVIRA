import type { ConsultaData } from './types';

export const STORAGE_KEY = 'ovira.consulta.v1';

export const emptyData = (): ConsultaData => ({
  version: 1,
  entries: [],
  careCountry: 'ES',
  activity: { step: 'concern' },
  brief: { questionIds: [], hidden: ['history'] },
});

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const loadData = (storage: KeyValueStorage): ConsultaData => {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyData();
    const parsed = JSON.parse(raw);
    if (parsed?.version !== 1 || !Array.isArray(parsed.entries)) return emptyData();
    const defaults = emptyData();
    return {
      ...defaults,
      ...parsed,
      activity: { ...defaults.activity, ...parsed.activity },
      brief: { ...defaults.brief, ...parsed.brief },
    };
  } catch {
    return emptyData();
  }
};

export const saveData = (storage: KeyValueStorage, data: ConsultaData) => {
  storage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const clearData = (storage: KeyValueStorage) => {
  storage.removeItem(STORAGE_KEY);
};
