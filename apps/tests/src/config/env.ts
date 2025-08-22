import { z } from 'zod';

const Env = z.object({
  CMS_URL: z.url().default('http://cms.velo.localhost'),
  CMS_API_URL: z.url().default('http://cms-api.velo.localhost'),
});

export const env = Env.parse(process.env);
