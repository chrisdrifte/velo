CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- CMS Menus (drafts)
CREATE TABLE IF NOT EXISTS cms_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  language TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_cms_menus_slug_language UNIQUE (slug, language),
  CONSTRAINT ck_cms_menus_language CHECK (language ~ '^([a-z]{2}(-[A-Z]{2})?|[*][*])$')
);

CREATE INDEX IF NOT EXISTS idx_cms_menus_updated_at
  ON cms_menus (updated_at DESC);