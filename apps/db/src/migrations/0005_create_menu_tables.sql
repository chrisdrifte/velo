CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- CMS Menus (drafts only)
CREATE TABLE IF NOT EXISTS cms_menus (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for quick lookups by slug
CREATE INDEX IF NOT EXISTS idx_cms_menus_slug
  ON cms_menus (slug);

-- Storefront Menus (published only)
CREATE TABLE IF NOT EXISTS storefront_menus (
  id UUID PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  items JSONB NOT NULL,
  content_hash TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL
);

-- Index for quick lookups by slug
CREATE INDEX IF NOT EXISTS idx_storefront_menus_slug
  ON storefront_menus (slug);

-- Index for content hash deduplication
CREATE INDEX IF NOT EXISTS idx_storefront_menus_content_hash
  ON storefront_menus (content_hash);