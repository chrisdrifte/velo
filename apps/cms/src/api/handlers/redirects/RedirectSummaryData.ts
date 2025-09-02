import { redirectSummarySchema } from './redirectSummarySchema';
import z from 'zod';

export type RedirectSummaryData = z.infer<typeof redirectSummarySchema>;
