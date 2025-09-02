import { pageRouteSummarySchema } from './pageRouteSummarySchema';
import z from 'zod';

export const pageRouteSummaryArraySchema = z.array(pageRouteSummarySchema);
