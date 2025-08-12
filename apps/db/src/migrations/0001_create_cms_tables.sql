CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Pages
CREATE TABLE IF NOT EXISTS cms_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  data JSONB NOT NULL
);

INSERT INTO cms_pages (name, data)
VALUES (
  'Untitled',
  '{
    "content": [
      {
        "props": { "children": "Hello, world", "id": "id" },
        "type": "HeadingBlock"
      }
    ],
    "root": {}
  }'::jsonb
);

-- Page routes
CREATE TABLE IF NOT EXISTS cms_page_routes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  language TEXT NOT NULL,
  path TEXT NOT NULL,
  page_id UUID NOT NULL REFERENCES cms_pages(id) ON DELETE CASCADE,
  is_canonical BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT uq_cms_page_routes_lang_path UNIQUE (language, path),
  CONSTRAINT ck_cms_page_routes_language CHECK (language ~ '^[a-z]{2}(-[A-Z]{2})?$'),
  CONSTRAINT ck_cms_page_routes_path CHECK (left(path, 1) = '/')
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_cms_page_routes_canonical_per_lang_page
  ON cms_page_routes (language, page_id)
  WHERE is_canonical;

CREATE INDEX IF NOT EXISTS idx_cms_page_routes_resolve
  ON cms_page_routes (language, path);

CREATE INDEX IF NOT EXISTS idx_cms_page_routes_sitemap
  ON cms_page_routes (language)
  WHERE is_canonical;


-- Page redirects
CREATE TABLE IF NOT EXISTS cms_redirects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  language TEXT NOT NULL,
  path TEXT NOT NULL,
  url TEXT NULL,
  http_code SMALLINT NOT NULL DEFAULT 302,
  CONSTRAINT uq_cms_redirects_lang_path UNIQUE (language, path),
  CONSTRAINT ck_cms_redirects_language CHECK (language ~ '^[a-z]{2}(-[A-Z]{2})?$'),
  CONSTRAINT ck_cms_redirects_path CHECK (left(path, 1) = '/'),
  CONSTRAINT ck_cms_redirects_http_code CHECK (http_code IN (301, 302))
);