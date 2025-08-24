import { PageSummarySchema } from './PageSummarySchema';
import z from 'zod';

export const PageSummaryArraySchema = z.array(PageSummarySchema);
