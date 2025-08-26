import { PageRouteSummarySchema } from './PageRouteSummarySchema';
import z from 'zod';

export const PageRouteSummaryArraySchema = z.array(PageRouteSummarySchema);
