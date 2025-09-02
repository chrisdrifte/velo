import { pageSummarySchema } from './pageSummarySchema';
import z from 'zod';

export type PageSummaryData = z.infer<typeof pageSummarySchema>;
