-- Seed storefront pages for manual inspection / sanity checks
INSERT INTO storefront_pages (
  id,
  language,
  path,
  name,
  data,
  content_hash,
  published_at
)
VALUES
  (
    '00000000-0000-0000-0000-000000000000',
    'en',
    '/',
    'Homepage',
    '{"content":[{"type":"HeadingBlock","props":{"children":"Home","id":"h1"}}],"root":{}}'::jsonb,
    repeat('0', 64),
    CURRENT_TIMESTAMP
  )
ON CONFLICT (id) DO NOTHING;
