import { redirectSummarySchema } from './redirectSummarySchema';
import z from 'zod';

export const redirectSummaryArraySchema = z.array(redirectSummarySchema);
