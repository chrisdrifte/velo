CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Triggers

CREATE OR REPLACE FUNCTION update_updated_at() 
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Shipping zones
CREATE TABLE IF NOT EXISTS pim_shipping_zones (
  zone CHAR(5) PRIMARY KEY,
  name TEXT NOT NULL
);

INSERT INTO pim_shipping_zones (zone, name)
VALUES 
  ('ES', 'Spain'),
  ('GB', 'Great Britain');

-- Tax groups
CREATE TABLE IF NOT EXISTS pim_tax_groups (
  id SERIAL PRIMARY KEY,
  zone CHAR(5) NOT NULL,                   
  name TEXT NOT NULL,
  rate NUMERIC NOT NULL,
  FOREIGN KEY (zone) REFERENCES pim_shipping_zones(zone)
);

CREATE INDEX idx_pim_product_tax_groups ON pim_tax_groups(zone);

INSERT INTO pim_tax_groups (zone, name, rate)
VALUES 
  ('ES', 'Standard Rate', 21.00),  -- Tax rate for Spain
  ('GB', 'Standard Rate', 20.00);

-- Products
CREATE TYPE product_type AS ENUM ('product', 'variant');

CREATE TABLE IF NOT EXISTS pim_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),  
  type product_type NOT NULL,
  ean TEXT UNIQUE,
  name TEXT NOT NULL,
  data JSONB NOT NULL,
  parent_product_id UUID,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP,
  published_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_product_id) REFERENCES pim_products(id) ON DELETE CASCADE
);

CREATE TRIGGER pim_products_before_update_set_updated_at
BEFORE UPDATE ON pim_products
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

CREATE INDEX idx_pim_products ON pim_products(ean, published_at);

WITH inserted_tshirt AS (
  INSERT INTO pim_products (type, ean, name, data, created_at, updated_at, published_at)
  VALUES 
    ('product', '1234567890123', 'T-shirt', '{"color": "red", "size": ["S", "M", "L"]}', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  RETURNING id
)

INSERT INTO pim_products (type, ean, name, data, parent_product_id, created_at, updated_at, published_at)
SELECT 
  'variant', 
  '1234567890124', 
  'T-shirt - Red, Size M', 
  '{"color": "red", "size": "M"}', 
  id,  -- Parent product UUID
  CURRENT_TIMESTAMP, 
  CURRENT_TIMESTAMP, 
  CURRENT_TIMESTAMP
FROM inserted_tshirt;

-- Product images
CREATE TABLE IF NOT EXISTS pim_product_images (
  id SERIAL PRIMARY KEY,
  product_id UUID NOT NULL,                   
  image_path TEXT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES pim_products(id)  
);

CREATE INDEX idx_pim_product_images ON pim_product_images(product_id);

WITH inserted_tshirt AS (
  SELECT id FROM pim_products WHERE ean = '1234567890123' LIMIT 1
)
INSERT INTO pim_product_images (product_id, image_path)
SELECT id, 'images/tshirt_red.png' FROM inserted_tshirt;

-- Product prices
CREATE TYPE product_price_type AS ENUM ('rrp', 'sale');

CREATE TABLE IF NOT EXISTS pim_product_prices (
  id SERIAL PRIMARY KEY,
  product_id UUID NOT NULL,
  zone CHAR(5) NOT NULL,
  tax_group_id INTEGER NOT NULL,                    
  price INTEGER NOT NULL,
  currency CHAR(3) NOT NULL,
  price_type product_price_type NOT NULL,                     
  published_at TIMESTAMP NOT NULL,
  FOREIGN KEY (product_id) REFERENCES pim_products(id),
  FOREIGN KEY (zone) REFERENCES pim_shipping_zones(zone),
  FOREIGN KEY (tax_group_id) REFERENCES pim_tax_groups(id)
);

CREATE INDEX idx_pim_product_prices ON pim_product_prices(product_id, zone, published_at);

WITH inserted_tshirt AS (
  SELECT id FROM pim_products WHERE ean = '1234567890123' LIMIT 1
),
inserted_variant AS (
  SELECT id FROM pim_products WHERE ean = '1234567890124' LIMIT 1
)
INSERT INTO pim_product_prices (product_id, zone, tax_group_id, price, currency, price_type, published_at)
SELECT 
  id, 'ES', 1, 1500, 'EUR', 'rrp'::product_price_type, CURRENT_TIMESTAMP  -- RRP for T-shirt
FROM inserted_tshirt
UNION ALL
SELECT 
  id, 'ES', 1, 1200, 'EUR', 'sale'::product_price_type, CURRENT_TIMESTAMP  -- Sale price for variant
FROM inserted_variant;


-- Product prices
CREATE TYPE product_availability_type AS ENUM ('not-available', 'in-stock');

CREATE TABLE IF NOT EXISTS pim_product_availability (
  id SERIAL PRIMARY KEY,
  product_id UUID NOT NULL,
  zone CHAR(5) NOT NULL,
  type product_availability_type NOT NULL,
  quantity INTEGER NOT NULL,
  shipping_min INTEGER NOT NULL,                    
  shipping_max INTEGER NOT NULL,
  published_at TIMESTAMP NOT NULL,
  FOREIGN KEY (product_id) REFERENCES pim_products(id),
  FOREIGN KEY (zone) REFERENCES pim_shipping_zones(zone),
  CONSTRAINT check_shipping_min_max CHECK (shipping_min <= shipping_max)
);

CREATE INDEX idx_pim_product_availability ON pim_product_availability(product_id, zone, published_at);

WITH inserted_tshirt AS (
  SELECT id FROM pim_products WHERE ean = '1234567890123' LIMIT 1
),
inserted_variant AS (
  SELECT id FROM pim_products WHERE ean = '1234567890124' LIMIT 1
)
INSERT INTO pim_product_availability (product_id, zone, type, quantity, shipping_min, shipping_max, published_at)
SELECT 
  id, 'ES', 'in-stock'::product_availability_type, 100, 1, 50, CURRENT_TIMESTAMP
FROM inserted_tshirt
UNION ALL
SELECT 
  id, 'ES', 'in-stock'::product_availability_type, 50, 1, 50, CURRENT_TIMESTAMP
FROM inserted_variant;

