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

SELECT setval(
  pg_get_serial_sequence('pim_tax_groups','id'),
  GREATEST((SELECT COALESCE(MAX(id),0) FROM pim_tax_groups), 3)
);

-- Products (PK: id UUID). Triggers will create matching pim_sellables rows.
-- Note: EANs comply with the CHECK (8/12/13 digits) and are unique.
INSERT INTO pim_products (id, ean, name, data, tax_group_id, created_at, published_at) VALUES
  ('11111111-1111-4111-8111-111111111111','8712345678901','Veloci Comet 700c Carbon Road Bike — Size 54','{}'::jsonb,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
  ('22222222-2222-4222-8222-222222222222','5901234123457','TrailBlazer MTB Helmet — Size M','{}'::jsonb,2,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP),
  ('33333333-3333-4333-8333-333333333333',NULL,'Carbon Bottle Cage','{}'::jsonb,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- 1) A BUNDLE product group (trigger ⇒ creates 'bundle' sellable)
INSERT INTO pim_product_groups (id, type, name, data, created_at, published_at)
VALUES
  ('44444444-4444-4444-8444-444444444444', 'bundle', 'Helmet + Gloves Bundle', '{}'::jsonb, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- 2) A VARIANT product group (no sellable gets created)
INSERT INTO pim_product_groups (id, type, name, data, created_at, published_at)
VALUES
  ('55555555-5555-4555-8555-555555555555', 'variant', 'Comet Jersey Sizes', '{}'::jsonb, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- 3) Group memberships (denormalized group_type is set by trigger)
--    Bundle: add P1 + P2
INSERT INTO pim_product_group_items (group_id, product_id)
VALUES
  ('44444444-4444-4444-8444-444444444444','11111111-1111-4111-8111-111111111111'), -- P1
  ('44444444-4444-4444-8444-444444444444','22222222-2222-4222-8222-222222222222')  -- P2
ON CONFLICT DO NOTHING;

--    Variant group: add P1 + P3
INSERT INTO pim_product_group_items (group_id, product_id)
VALUES
  ('55555555-5555-4555-8555-555555555555','11111111-1111-4111-8111-111111111111'), -- P1
  ('55555555-5555-4555-8555-555555555555','33333333-3333-4333-8333-333333333333')  -- P3
ON CONFLICT DO NOTHING;

-- 4) Prices (minor units). Fix published_at so seeds stay idempotent.
--    Product P1 in EU: RRP + SALE
INSERT INTO pim_prices
  (sellable_id, sellable_type, shipping_zone, price, currency, price_type, published_at)
VALUES
  ('11111111-1111-4111-8111-111111111111','product','EU',19999,'EUR','rrp','2024-01-01T00:00:00Z'),
  ('11111111-1111-4111-8111-111111111111','product','EU',17999,'EUR','sale','2024-06-01T00:00:00Z')
ON CONFLICT DO NOTHING;

--    Product P2 in US: RRP
INSERT INTO pim_prices
  (sellable_id, sellable_type, shipping_zone, price, currency, price_type, published_at)
VALUES
  ('22222222-2222-4222-8222-222222222222','product','US',7999,'USD','rrp','2024-01-01T00:00:00Z')
ON CONFLICT DO NOTHING;

--    Bundle in EU: RRP
INSERT INTO pim_prices
  (sellable_id, sellable_type, shipping_zone, price, currency, price_type, published_at)
VALUES
  ('44444444-4444-4444-8444-444444444444','bundle','EU',24999,'EUR','rrp','2024-01-01T00:00:00Z')
ON CONFLICT DO NOTHING;

-- 5) Availability snapshots
--    P1 in EU: in stock
INSERT INTO pim_availability
  (sellable_id, sellable_type, shipping_zone, type, quantity, shipping_min, shipping_max, published_at)
VALUES
  ('11111111-1111-4111-8111-111111111111','product','EU','in_stock',5,1,3,'2024-01-01T00:00:00Z')
ON CONFLICT DO NOTHING;

--    P2 in US: not available
INSERT INTO pim_availability
  (sellable_id, sellable_type, shipping_zone, type, quantity, shipping_min, shipping_max, published_at)
VALUES
  ('22222222-2222-4222-8222-222222222222','product','US','not_available',0,0,0,'2024-01-01T00:00:00Z')
ON CONFLICT DO NOTHING;

--    Bundle in EU: in stock
INSERT INTO pim_availability
  (sellable_id, sellable_type, shipping_zone, type, quantity, shipping_min, shipping_max, published_at)
VALUES
  ('44444444-4444-4444-8444-444444444444','bundle','EU','in_stock',10,2,5,'2024-01-01T00:00:00Z')
ON CONFLICT DO NOTHING;