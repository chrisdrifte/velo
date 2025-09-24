CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- CMS Menus (drafts)
CREATE TABLE IF NOT EXISTS cms_menus (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language ~ '^([a-z]{2}(-[A-Z]{2})?|\*\*)$'),
  data JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE UNIQUE INDEX IF NOT EXISTS uq_cms_menus_slug_language ON cms_menus (slug, language);
CREATE INDEX IF NOT EXISTS idx_cms_menus_updated_at ON cms_menus (updated_at DESC);