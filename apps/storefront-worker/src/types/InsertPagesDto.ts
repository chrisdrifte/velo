import { InsertRowDto } from './InsertRowDto.js';

export type InsertPagesDto = {
  eventId: string;
  occurredAt: string;
  rows: InsertRowDto[];
};
