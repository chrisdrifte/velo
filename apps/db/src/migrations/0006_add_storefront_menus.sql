CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Storefront Menus (published)
CREATE TABLE IF NOT EXISTS storefront_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL,
  language TEXT NOT NULL,
  name TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',
  content_hash TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT ck_storefront_menus_language CHECK (language ~ '^([a-z]{2}(-[A-Z]{2})?|[*][*])$')
);

-- No unique constraint on (slug, language) to retain history
CREATE INDEX IF NOT EXISTS idx_storefront_menus_latest
  ON storefront_menus (slug, language, published_at DESC, updated_at DESC)
  INCLUDE (name, items, content_hash);

CREATE INDEX IF NOT EXISTS idx_storefront_menus_content_hash
  ON storefront_menus (content_hash);