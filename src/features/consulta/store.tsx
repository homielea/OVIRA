import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { toDateKey } from './dates';
import { clearData, emptyData, loadData, saveData } from './storage';
import type { KeyValueStorage } from './storage';
import type { ConsultaData } from './types';

type UpdateResult = { ok: true; data: ConsultaData } | { ok: false };

type ConsultaContextValue = {
  data: ConsultaData;
  todayKey: string;
  update: (change: (current: ConsultaData) => ConsultaData) => UpdateResult;
  eraseAll: () => boolean;
  createId: () => string;
};

const ConsultaContext = createContext<ConsultaContextValue | null>(null);

const defaultCreateId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

type ProviderProps = {
  children: ReactNode;
  storage?: KeyValueStorage;
  now?: () => Date;
  createId?: () => string;
};

export const ConsultaProvider = ({ children, storage = window.localStorage, now = () => new Date(), createId = defaultCreateId }: ProviderProps) => {
  const [data, setData] = useState(() => loadData(storage));
  const current = useRef(data);

  const update = useCallback(
    (change: (value: ConsultaData) => ConsultaData): UpdateResult => {
      const next = change(current.current);
      try {
        saveData(storage, next);
      } catch {
        return { ok: false };
      }
      current.current = next;
      setData(next);
      return { ok: true, data: next };
    },
    [storage],
  );

  const eraseAll = useCallback(() => {
    try {
      clearData(storage);
    } catch {
      return false;
    }
    current.current = emptyData();
    setData(current.current);
    return true;
  }, [storage]);

  return (
    <ConsultaContext.Provider value={{ data, todayKey: toDateKey(now()), update, eraseAll, createId }}>{children}</ConsultaContext.Provider>
  );
};

export const useConsulta = () => {
  const value = useContext(ConsultaContext);
  if (!value) throw new Error('useConsulta must be used within ConsultaProvider');
  return value;
};
