-- Pages (deterministic UUIDs)
INSERT INTO cms_pages (id, name, data) VALUES
  ('aaaaaaa1-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'About Us', '{}'::jsonb),
  ('bbbbbbb2-bbbb-4bbb-8bbb-bbbbbbbbbbb2', 'Road Bikes', '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Page Routes (unique by language+path; one canonical per (language,page))
INSERT INTO cms_page_routes (id, language, path, page_id, is_canonical) VALUES
  ('11111111-1111-4111-8111-111111111111', 'en',    '/About',                  'aaaaaaa1-aaaa-4aaa-8aaa-aaaaaaaaaaa1', true),
  ('11111111-1111-4111-8111-111111111112', 'en',    '/About-Us',               'aaaaaaa1-aaaa-4aaa-8aaa-aaaaaaaaaaa1', false),

  ('11111111-1111-4111-8111-111111111113', 'en',    '/Bikes/Road',             'bbbbbbb2-bbbb-4bbb-8bbb-bbbbbbbbbbb2', true),

  ('11111111-1111-4111-8111-111111111114', 'es-ES', '/Sobre',                  'aaaaaaa1-aaaa-4aaa-8aaa-aaaaaaaaaaa1', true),
  ('11111111-1111-4111-8111-111111111115', 'es-ES', '/Bicicletas/Carretera',   'bbbbbbb2-bbbb-4bbb-8bbb-bbbbbbbbbbb2', true),

  ('11111111-1111-4111-8111-111111111116', 'en-GB', '/About',                  'aaaaaaa1-aaaa-4aaa-8aaa-aaaaaaaaaaa1', true),

  ('11111111-1111-4111-8111-111111111117', 'fr',    '/A-Propos',               'aaaaaaa1-aaaa-4aaa-8aaa-aaaaaaaaaaa1', true)
ON CONFLICT DO NOTHING;

-- Redirects (exactly one target: page or URL)
INSERT INTO cms_redirects (id, language, path, url, http_code) VALUES
  ('22222222-2222-4222-8222-222222222221', 'en',    '/Old-About', 'https://dev.shopvelo.io:3000/about', 301),
  ('22222222-2222-4222-8222-222222222222', 'en',    '/RoadBikes', 'https://dev.shopvelo.io:3000/bikes/road', 302),
  ('22222222-2222-4222-8222-222222222223', 'fr',    '/Promo',     'https://dev.shopvelo.io:3000/fr/promo', 302),
  ('22222222-2222-4222-8222-222222222224', 'es-ES', '/Ofertas',   'https://dev.shopvelo.io:3000/es/ofertas', 301)
ON CONFLICT DO NOTHING;
