import { pageSummarySchema } from './pageSummarySchema';
import z from 'zod';

export const pageSummaryArraySchema = z.array(pageSummarySchema);
