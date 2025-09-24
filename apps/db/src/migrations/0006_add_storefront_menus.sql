CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Storefront Menus (published)
CREATE TABLE IF NOT EXISTS storefront_menus (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',
  content_hash TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE UNIQUE INDEX IF NOT EXISTS uq_storefront_menus_slug ON storefront_menus (slug);
CREATE INDEX IF NOT EXISTS idx_storefront_menus_updated_at ON storefront_menus (updated_at DESC);