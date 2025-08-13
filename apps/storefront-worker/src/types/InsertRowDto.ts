export type InsertRowDto = {
  language: string;
  path: string;
  name: string;
  data: Record<string, unknown>;
  contentHash: string;
  publishedAt: string;
};
