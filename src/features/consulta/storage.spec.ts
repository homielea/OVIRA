import { describe, expect, it } from 'vitest';
import { STORAGE_KEY, clearData, emptyData, loadData, saveData } from './storage';

const memoryStorage = () => {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
};

describe('storage', () => {
  it('round-trips data and clears it', () => {
    const storage = memoryStorage();
    const data = { ...emptyData(), depressionHistory: 'unsure' as const };
    saveData(storage, data);
    const loaded = loadData(storage);
    clearData(storage);
    expect([loaded, storage.getItem(STORAGE_KEY)]).toEqual([data, null]);
  });

  it('falls back to empty data for corrupt or unknown versions', () => {
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEY, '{not json');
    const corrupt = loadData(storage);
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 99, entries: [] }));
    expect([corrupt, loadData(storage)]).toEqual([emptyData(), emptyData()]);
  });

  it('fills defaults for fields added after a record was written', () => {
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, entries: [], careCountry: 'unknown', brief: { questionIds: ['q.timing'] } }));
    expect(loadData(storage)).toEqual({
      ...emptyData(),
      careCountry: 'unknown',
      brief: { questionIds: ['q.timing'], hidden: ['history'] },
    });
  });
});
