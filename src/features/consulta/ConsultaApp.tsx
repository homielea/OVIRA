import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ActivityScreen } from './components/ActivityScreen';
import { BriefScreen } from './components/BriefScreen';
import { CareScreen } from './components/CareScreen';
import { CheckInScreen } from './components/CheckInScreen';
import { DataScreen } from './components/DataScreen';
import { HelpScreen } from './components/HelpScreen';
import { HomeScreen } from './components/HomeScreen';
import { LibraryScreen } from './components/LibraryScreen';
import { TimelineScreen } from './components/TimelineScreen';
import { Layout } from './components/ui';
import { ConsultaProvider } from './store';
import type { KeyValueStorage } from './storage';

const KeyedCheckIn = () => {
  const { search } = useLocation();
  return <CheckInScreen key={search} />;
};

export const ConsultaRoutes = () => (
  <Layout>
    <Routes>
      <Route index element={<HomeScreen />} />
      <Route path="registro" element={<KeyedCheckIn />} />
      <Route path="cronologia" element={<TimelineScreen />} />
      <Route path="prepara" element={<ActivityScreen />} />
      <Route path="resumen" element={<BriefScreen />} />
      <Route path="opciones" element={<CareScreen />} />
      <Route path="biblioteca" element={<LibraryScreen />} />
      <Route path="ayuda" element={<HelpScreen />} />
      <Route path="datos" element={<DataScreen />} />
      <Route path="*" element={<Navigate to="." replace />} />
    </Routes>
  </Layout>
);

type Props = { storage?: KeyValueStorage; now?: () => Date; createId?: () => string };

const ConsultaApp = ({ storage, now, createId }: Props) => (
  <ConsultaProvider storage={storage} now={now} createId={createId}>
    <ConsultaRoutes />
  </ConsultaProvider>
);

export default ConsultaApp;
