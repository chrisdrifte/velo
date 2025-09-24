export interface InsertMenusDto {
  eventId: string;
  occurredAt: string;
  slug: string;
  language: string;
  name: string;
  items: unknown[];
  contentHash: string;
  publishedAt: string;
}