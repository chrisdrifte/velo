import * as z from 'zod';

import { createEnv } from '@velo/helpers';

const viteEnvSchema = z.object({
  VITE_IS_DEV: z.optional(z.string('true')),
  VITE_CMS_URL: z.string(),
  VITE_PIM_URL: z.string(),
  VITE_STOREFRONT_URL: z.string(),
  VITE_TRAEFIK_DASHBOARD_URL: z.string(),
  VITE_POSTGRES_DASHBOARD_URL: z.string(),
  VITE_RABBITMQ_DASHBOARD_URL: z.string(),
  VITE_REDIS_DASHBOARD_URL: z.string(),
  VITE_DOCS_URL: z.string(),
});

viteEnvSchema.parse(import.meta.env);

export const env = createEnv<
  [
    'VITE_IS_DEV',
    'VITE_CMS_URL',
    'VITE_PIM_URL',
    'VITE_STOREFRONT_URL',
    'VITE_TRAEFIK_DASHBOARD_URL',
    'VITE_POSTGRES_DASHBOARD_URL',
    'VITE_RABBITMQ_DASHBOARD_URL',
    'VITE_REDIS_DASHBOARD_URL',
    'VITE_DOCS_URL'
  ]
>(import.meta.env);
