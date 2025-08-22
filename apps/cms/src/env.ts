import * as z from 'zod';

import { createEnv } from '@velo/helpers';

const viteEnvSchema = z.object({
  VITE_IS_DEV: z.enum(['true', 'false']).optional(),

  VITE_DOCS_URL: z.string(),
  VITE_TRAEFIK_DASHBOARD_URL: z.string(),
  VITE_POSTGRES_DASHBOARD_URL: z.string(),
  VITE_RABBITMQ_DASHBOARD_URL: z.string(),
  VITE_REDIS_DASHBOARD_URL: z.string(),

  VITE_CMS_URL: z.string(),
  VITE_CMS_API_URL: z.string(),
  VITE_PIM_URL: z.string(),
  VITE_PIM_API_URL: z.string(),
  VITE_STOREFRONT_URL: z.string(),
  VITE_STOREFRONT_API_URL: z.string(),
});

console.log('process.env', process.env);
console.log('import.meta.env', import.meta.env);

viteEnvSchema.parse(import.meta.env);

export const env = createEnv<
  [
    'VITE_IS_DEV',

    'VITE_DOCS_URL',
    'VITE_TRAEFIK_DASHBOARD_URL',
    'VITE_POSTGRES_DASHBOARD_URL',
    'VITE_RABBITMQ_DASHBOARD_URL',
    'VITE_REDIS_DASHBOARD_URL',

    'VITE_CMS_URL',
    'VITE_CMS_API_URL',
    'VITE_PIM_URL',
    'VITE_PIM_API_URL',
    'VITE_STOREFRONT_URL',
    'VITE_STOREFRONT_API_URL'
  ]
>(typeof window === 'undefined' ? process.env : import.meta.env);
