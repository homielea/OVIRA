export const isConsultaEnabled = (env: Record<string, string | boolean | undefined> = import.meta.env) =>
  env.VITE_FEATURE_CONSULTA === 'true';

export const CONSULTA_PATH = '/consulta';

export const path = (segment = '') => (segment ? `${CONSULTA_PATH}/${segment}` : CONSULTA_PATH);
