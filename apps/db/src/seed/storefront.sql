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
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    'en',
    '/',
    'Seed Home',
    '{"content":[{"type":"HeadingBlock","props":{"children":"Welcome to the seeded home page","id":"h1"}}],"root":{}}'::jsonb,
    repeat('a', 64),
    CURRENT_TIMESTAMP
  ),
  (
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'es-ES',
    '/',
    'Semilla Inicio',
    '{"content":[{"type":"HeadingBlock","props":{"children":"Bienvenido a la página de inicio sembrada","id":"h1"}}],"root":{}}'::jsonb,
    repeat('b', 64),
    CURRENT_TIMESTAMP
  ),
  (
    'cbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    'en',
    '/about',
    'About',
    '{"content":[{"type":"HeadingBlock","props":{"children":"Hello to the about","id":"h1"}}],"root":{}}'::jsonb,
    repeat('b', 64),
    CURRENT_TIMESTAMP
  )
ON CONFLICT (id) DO NOTHING;
