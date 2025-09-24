import { InsertMenuRowDto } from './InsertMenuRowDto.js';

export type InsertMenusDto = {
  eventId: string;
  occurredAt: string;
  rows: InsertMenuRowDto[];
};