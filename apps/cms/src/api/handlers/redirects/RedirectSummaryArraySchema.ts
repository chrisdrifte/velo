import { RedirectSummarySchema } from './RedirectSummarySchema';
import z from 'zod';

export const RedirectSummaryArraySchema = z.array(RedirectSummarySchema);
