import { z } from 'zod';

export const envSchema = z.object({
  // Compose
  COMPOSE_PROFILES: z.string().default('infra,dev,docs'),
  COMPOSE_PROJECT_NAME: z.string().default('velo'),

  // User
  CUSTOM_UID: z.string().default('1000'),
  CUSTOM_GID: z.string().default('1000'),

  // Traefik
  TRAEFIK_DASHBOARD_URL_PUBLIC: z
    .url()
    .default('http://traefik.velo.localhost'),

  // Postgres
  POSTGRES_HOST: z.string().default('postgres'),
  POSTGRES_PORT: z.number().default(5432),
  POSTGRES_DB: z.string().default('velo'),
  POSTGRES_USER: z.string().default('velo'),
  POSTGRES_PASSWORD_SECRET: z.string().default('velo'),
  POSTGRES_DASHBOARD_URL_PUBLIC: z
    .url()
    .default('http://postgres.velo.localhost'),

  // RabbitMQ
  RABBITMQ_DEFAULT_USER: z.string().default('velo'),
  RABBITMQ_DEFAULT_PASS_SECRET: z.string().default('velo'),
  RABBITMQ_URL_SECRET: z.url().default('amqp://velo:velo@rabbitmq:5672'),
  RABBITMQ_DASHBOARD_URL_PUBLIC: z
    .url()
    .default('http://rabbitmq.velo.localhost'),

  // Redis
  REDIS_HOST: z.string().default('redis'),
  REDIS_PORT: z.number().default(6379),
  REDIS_URL: z.url().default('redis://redis:6379'),
  REDIS_DASHBOARD_URL_PUBLIC: z.url().default('http://redis.velo.localhost'),

  // Redis Insight
  RI_REDIS_ALIAS: z.string().default('velo'),
  RI_REDIS_HOST: z.string().default('redis'),
  RI_REDIS_PORT: z.number().default(6379),
  RI_ACCEPT_TERMS_AND_CONDITIONS: z.coerce.boolean().default(true),
  RI_DATABASE_MANAGEMENT: z.coerce.boolean().default(false),

  // Docs
  DOCS: z.string().default('docs'),
  DOCS_HOST: z.string().default('docs.velo.localhost'),
  DOCS_PORT: z.number().default(3000),
  DOCS_URL_PUBLIC: z.url().default('http://docs.velo.localhost'),
  NO_WATCH_DOCS: z.coerce.boolean().optional(),

  // CMS
  CMS: z.string().default('cms'),
  CMS_HOST: z.string().default('cms.velo.localhost'),
  CMS_PORT: z.number().default(3001),
  CMS_URL_PUBLIC: z.url().default('http://cms.velo.localhost'),
  CMS_URL_INTERNAL: z.url().default('http://cms:3001'),
  NO_WATCH_CMS: z.coerce.boolean().optional(),

  // CMS API
  CMS_API: z.string().default('cms-api'),
  CMS_API_HOST: z.string().default('cms-api.velo.localhost'),
  CMS_API_PORT: z.number().default(3002),
  CMS_API_URL_PUBLIC: z.url().default('http://cms-api.velo.localhost'),
  CMS_API_URL_INTERNAL: z.url().default('http://cms-api:3002'),
  NO_WATCH_CMS_API: z.coerce.boolean().optional(),

  // PIM
  PIM: z.string().default('pim'),
  PIM_HOST: z.string().default('pim.velo.localhost'),
  PIM_PORT: z.number().default(3003),
  PIM_URL_PUBLIC: z.url().default('http://pim.velo.localhost'),
  PIM_URL_INTERNAL: z.url().default('http://pim:3003'),
  NO_WATCH_PIM: z.coerce.boolean().optional(),

  // PIM API
  PIM_API: z.string().default('pim-api'),
  PIM_API_HOST: z.string().default('pim-api.velo.localhost'),
  PIM_API_PORT: z.number().default(3004),
  PIM_API_URL_PUBLIC: z.url().default('http://pim-api.velo.localhost'),
  PIM_API_URL_INTERNAL: z.url().default('http://pim-api:3004'),
  NO_WATCH_PIM_API: z.coerce.boolean().optional(),

  // Storefront
  STOREFRONT: z.string().default('storefront'),
  STOREFRONT_HOST: z.string().default('velo.localhost'),
  STOREFRONT_PORT: z.number().default(3005),
  STOREFRONT_URL_PUBLIC: z.url().default('http://velo.localhost'),
  STOREFRONT_URL_INTERNAL: z.url().default('http://storefront:3005'),
  NO_WATCH_STOREFRONT: z.coerce.boolean().optional(),

  // Storefront API
  STOREFRONT_API: z.string().default('storefront-api'),
  STOREFRONT_API_HOST: z.string().default('storefront-api.velo.localhost'),
  STOREFRONT_API_PORT: z.number().default(3006),
  STOREFRONT_API_URL_PUBLIC: z
    .url()
    .default('http://storefront-api.velo.localhost'),
  STOREFRONT_API_URL_INTERNAL: z.url().default('http://storefront-api:3006'),
  NO_WATCH_STOREFRONT_API: z.coerce.boolean().optional(),

  // Storefront Worker
  STOREFRONT_WORKER: z.string().default('storefront-worker'),
  STOREFRONT_WORKER_PORT: z.number().default(3007),
  NO_WATCH_STOREFRONT_WORKER: z.coerce.boolean().optional(),

  // DAM
  DAM: z.string().default('dam'),
  DAM_HOST: z.string().default('dam.velo.localhost'),
  DAM_PORT: z.number().default(3008),
  DAM_URL_PUBLIC: z.url().default('http://dam.velo.localhost'),
  DAM_URL_INTERNAL: z.url().default('http://dam:3008'),
  NO_WATCH_DAM: z.coerce.boolean().optional(),

  // DAM API
  DAM_API: z.string().default('dam-api'),
  DAM_API_HOST: z.string().default('dam-api.velo.localhost'),
  DAM_API_PORT: z.number().default(3009),
  DAM_API_URL_PUBLIC: z.url().default('http://dam-api.velo.localhost'),
  DAM_API_URL_INTERNAL: z.url().default('http://dam-api:3009'),
  NO_WATCH_DAM_API: z.coerce.boolean().optional(),
  DAM_UPLOAD_ROOT: z.string().default('/uploads'),
  DAM_MAX_UPLOAD_BYTES: z.number().default(26214400),
});
