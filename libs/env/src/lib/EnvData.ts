import { envSchema } from './envSchema.js';
import z from 'zod';

export type EnvData = z.infer<typeof envSchema>;
