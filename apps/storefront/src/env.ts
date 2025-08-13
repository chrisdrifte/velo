import { createEnv } from '@velo/helpers';

export const env = createEnv<
  ['VITE_PLAUSIBLE_SRC', 'VITE_PLAUSIBLE_DATA_DOMAIN']
>(import.meta.env);
