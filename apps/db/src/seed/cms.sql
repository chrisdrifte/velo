-- Pages (deterministic UUIDs)
INSERT INTO cms_pages (id, name, data) VALUES
  ('10000000-0000-4000-8000-000000000000', 'Homepage',  '{"content":[{"type":"HeadingBlock","props":{"children":"Home","id":"h1"}}],"root":{"props":{"title":"Homepage"}}}'::jsonb),
  ('20000000-0000-4000-8000-000000000000', 'PLP',       '{"content":[{"type":"HeadingBlock","props":{"children":"PLP","id":"h1"}}],"root":{"props":{"title":"PLP"}}}'::jsonb),
  ('30000000-0000-4000-8000-000000000000', 'PDP',       '{"content":[{"type":"HeadingBlock","props":{"children":"PDP","id":"h1"}}],"root":{"props":{"title":"PDP"}}}'::jsonb),
  ('40000000-0000-4000-8000-000000000000', 'SRP',       '{"content":[{"type":"HeadingBlock","props":{"children":"SRP","id":"h1"}}],"root":{"props":{"title":"SRP"}}}'::jsonb),
  ('50000000-0000-4000-8000-000000000000', 'FAQ',       '{"content":[{"type":"HeadingBlock","props":{"children":"FAQ","id":"h1"}}],"root":{"props":{"title":"FAQ"}}}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Page Routes (unique by language+path; per (language,page))
INSERT INTO cms_page_routes (id, language, path, page_id) VALUES
  ('11000000-0000-4000-8000-000000000000', '**', '/',           '10000000-0000-4000-8000-000000000000'),
  ('21000000-0000-4000-8000-000000000000', 'en', '/bikes',      '20000000-0000-4000-8000-000000000000'),
  ('22000000-0000-4000-8000-000000000000', 'es', '/bicicletas', '20000000-0000-4000-8000-000000000000'),
  ('31000000-0000-4000-8000-000000000000', '**', '/p/:id',      '30000000-0000-4000-8000-000000000000'),
  ('41000000-0000-4000-8000-000000000000', '**', '/search',     '40000000-0000-4000-8000-000000000000'),
  ('51000000-0000-4000-8000-000000000000', '**', '/faq',        '50000000-0000-4000-8000-000000000000')
ON CONFLICT DO NOTHING;

-- Redirects (exactly one target: page or URL)
INSERT INTO cms_redirects (id, language, path, url, http_code) VALUES
  ('40100000-0000-4000-8000-000000000000', 'en',    '/sale',    '/search?sale=true', 301),
  ('40200000-0000-4000-8000-000000000000', 'es',    '/rebajas', '/search?sale=true', 301)
ON CONFLICT DO NOTHING;
