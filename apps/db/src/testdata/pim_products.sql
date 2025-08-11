-- Shipping zones (PK: shipping_zone)
INSERT INTO pim_shipping_zones (shipping_zone, name) VALUES
  ('ES', 'Spain'),
  ('EU', 'European Union'),
  ('US', 'United States')
ON CONFLICT (shipping_zone) DO NOTHING;

-- Tax groups (SERIAL id). We set explicit IDs for determinism.
-- id=1 is used by e2e tests (TAX_GROUP_ID default).
INSERT INTO pim_tax_groups (id, shipping_zone, name, rate) VALUES
  (1, 'ES', 'ES Standard 21%', 0.2100),
  (2, 'ES', 'ES Reduced 10%', 0.1000),
  (3, 'EU', 'EU Standard 20%', 0.2000)
ON CONFLICT (id) DO NOTHING;

-- Keep the sequence in sync with the greatest inserted id
-- (safe even if the sequence already exists and is ahead).
SELECT setval('pim_tax_groups_id_seq', GREATEST(
  COALESCE((SELECT MAX(id) FROM pim_tax_groups), 0), 3
));

-- Products (PK: id UUID). Triggers will create matching pim_sellables rows.
-- Note: EANs comply with the CHECK (8/12/13 digits) and are unique.
INSERT INTO pim_products (id, ean, name, data, tax_group_id, created_at, published_at) VALUES
  (
    '11111111-1111-4111-8111-111111111111',
    '8712345678901',
    'Veloci Comet 700c Carbon Road Bike — Size 54',
    '{}'::jsonb,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    '5901234123457',
    'TrailBlazer MTB Helmet — Size M',
    '{}'::jsonb,
    2,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    NULL,
    'Carbon Bottle Cage',
    '{}'::jsonb,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
  )
ON CONFLICT (id) DO NOTHING;
