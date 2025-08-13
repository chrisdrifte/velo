import type { CmsRouteV1 } from './CmsRouteV1.js';

export type CmsPagePublishedV1 = {
  type: 'CmsPagePublished@v1';
  eventId: string; // UUID
  pageId: string; // UUID
  pageVersion: number; // integer
  name: string;
  data: Record<string, unknown>;
  routes: CmsRouteV1[];
  contentHash: string; // e.g., sha256 over {name,data,routes}
  publishedAt: string; // ISO timestamp
  occurredAt: string; // ISO timestamp
};
