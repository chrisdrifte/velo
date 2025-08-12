-- Seed storefront pages for manual inspection / sanity checks
INSERT INTO storefront_pages (
  id,
  language,
  path,
  name,
  data,
  is_canonical,
  content_hash,
  published_at
)
VALUES
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'en-GB',
    '/seed-home',
    'Seed Home',
    '{"content":[{"type":"HeadingBlock","props":{"children":"Welcome to the seeded home page","id":"h1"}}],"root":{}}'::jsonb,
    TRUE,
    repeat('a', 64),
    CURRENT_TIMESTAMP
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'es-ES',
    '/semilla-inicio',
    'Semilla Inicio',
    '{"content":[{"type":"HeadingBlock","props":{"children":"Bienvenido a la página de inicio sembrada","id":"h1"}}],"root":{}}'::jsonb,
    TRUE,
    repeat('b', 64),
    CURRENT_TIMESTAMP
  )
ON CONFLICT (id) DO NOTHING;
