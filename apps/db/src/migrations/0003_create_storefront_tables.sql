CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS storefront_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  language TEXT NOT NULL,
  path TEXT NOT NULL,
  name TEXT NOT NULL,
  data JSONB NOT NULL,
  content_hash TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  CONSTRAINT ck_storefront_pages_language CHECK (language ~ '^([a-z]{2}(-[A-Z]{2})?|[*][*])$'),
  CONSTRAINT ck_storefront_pages_path CHECK (left(path, 1) = '/')
);

CREATE INDEX IF NOT EXISTS idx_storefront_pages_resolve_latest
  ON storefront_pages (language, path, published_at DESC)
  INCLUDE (name, data, content_hash);

CREATE INDEX IF NOT EXISTS idx_storefront_pages_content_hash
  ON storefront_pages (content_hash);
