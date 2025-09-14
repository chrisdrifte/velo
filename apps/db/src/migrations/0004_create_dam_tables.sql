CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL,
  original_name TEXT NOT NULL,
  name_slug TEXT NOT NULL,
  language VARCHAR(8) NOT NULL,
  format VARCHAR(16) NOT NULL,
  extension VARCHAR(8) NOT NULL,
  size_bytes BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT ck_assets_language CHECK (language = '**' OR language ~ '^[a-z]{2}(-[A-Z]{2})?$'),
  CONSTRAINT ck_assets_format CHECK (format ~ '^image/'),
  CONSTRAINT ck_assets_extension CHECK (extension ~ '^[a-z0-9]+$'),
  CONSTRAINT ck_assets_size_bytes CHECK (size_bytes > 0)
);

CREATE INDEX IF NOT EXISTS idx_assets_group_id ON assets (group_id);
CREATE INDEX IF NOT EXISTS idx_assets_language ON assets (language);
CREATE INDEX IF NOT EXISTS idx_assets_name_slug ON assets (name_slug);
CREATE INDEX IF NOT EXISTS idx_assets_created_at ON assets (created_at DESC);