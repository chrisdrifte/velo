import { pageRouteSummarySchema } from './pageRouteSummarySchema';
import { z } from 'zod';

export type PageRouteSummaryData = z.infer<typeof pageRouteSummarySchema>;
