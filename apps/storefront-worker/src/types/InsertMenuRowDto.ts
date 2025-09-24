import { MenuItem } from '@velo/cms-events';

export type InsertMenuRowDto = {
  slug: string;
  name: string;
  language: string;
  items: MenuItem[];
  contentHash: string;
  publishedAt: string;
};