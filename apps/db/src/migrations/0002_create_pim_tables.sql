CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at() 
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Enums
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'pim_price_type') THEN
    CREATE TYPE pim_price_type AS ENUM ('rrp', 'sale');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'pim_sellable_type') THEN
    CREATE TYPE pim_sellable_type AS ENUM ('product', 'bundle');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'pim_product_type') THEN
    CREATE TYPE pim_product_type AS ENUM ('variant', 'bundle');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'pim_availability_type') THEN
    CREATE TYPE pim_availability_type AS ENUM ('not_available', 'in_stock');
  END IF;
END $$;

-- Shipping zones
CREATE TABLE IF NOT EXISTS pim_shipping_zones (
  shipping_zone VARCHAR(5) PRIMARY KEY,
  name TEXT NOT NULL
);

-- Tax groups
CREATE TABLE IF NOT EXISTS pim_tax_groups (
  id   SERIAL PRIMARY KEY,
  shipping_zone VARCHAR(5) NOT NULL,
  name TEXT NOT NULL,
  rate NUMERIC(6,4) NOT NULL,
  FOREIGN KEY (shipping_zone) REFERENCES pim_shipping_zones(shipping_zone)
);
CREATE INDEX IF NOT EXISTS idx_pim_product_tax_groups ON pim_tax_groups(shipping_zone);

-- Products
CREATE TABLE IF NOT EXISTS pim_products (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ean          TEXT UNIQUE,
  name         TEXT NOT NULL,
  data         JSONB NOT NULL,
  tax_group_id INTEGER NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMPTZ,
  published_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tax_group_id) REFERENCES pim_tax_groups(id),
  CONSTRAINT ck_ean_format CHECK (
    ean IS NULL OR ean ~ '^(?:[0-9]{8}|[0-9]{12}|[0-9]{13})$'
  )
);

DROP TRIGGER IF EXISTS pim_products_before_update_set_updated_at ON pim_products;
CREATE TRIGGER pim_products_before_update_set_updated_at
BEFORE UPDATE ON pim_products
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX IF NOT EXISTS idx_pim_products ON pim_products(ean, published_at);
CREATE INDEX IF NOT EXISTS idx_pim_products_data_gin
  ON pim_products USING GIN (data jsonb_path_ops);

-- Sellables 
CREATE TABLE IF NOT EXISTS pim_sellables (
  id           UUID NOT NULL,
  type         pim_sellable_type NOT NULL,
  ref          TEXT,  
  created_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMPTZ,
  published_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id, type)
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_pim_sellables_ref_unique
  ON pim_sellables (ref)
  WHERE ref IS NOT NULL;

ALTER TABLE pim_sellables
  ADD CONSTRAINT ck_sellables_ref_not_blank
  CHECK (ref IS NULL OR btrim(ref) <> '');

DROP TRIGGER IF EXISTS pim_sellables_before_update_set_updated_at ON pim_sellables;
CREATE TRIGGER pim_sellables_before_update_set_updated_at
BEFORE UPDATE ON pim_sellables
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Product groups
CREATE TABLE IF NOT EXISTS pim_product_groups (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type         pim_product_type NOT NULL,      -- 'variant' or 'bundle'
  name         TEXT NOT NULL,
  data         JSONB NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMPTZ,
  published_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DROP TRIGGER IF EXISTS pim_product_groups_before_update_set_updated_at ON pim_product_groups;
CREATE TRIGGER pim_product_groups_before_update_set_updated_at
BEFORE UPDATE ON pim_product_groups
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX IF NOT EXISTS idx_pim_product_groups_data_gin
  ON pim_product_groups USING GIN (data jsonb_path_ops);

-- Group membership (with denormalized group_type)
CREATE TABLE IF NOT EXISTS pim_product_group_items (
  group_id   UUID NOT NULL,
  product_id UUID NOT NULL,
  group_type pim_product_type, -- maintained via triggers below
  PRIMARY KEY (group_id, product_id),
  FOREIGN KEY (group_id)  REFERENCES pim_product_groups(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES pim_products(id)      ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_group_items_by_product ON pim_product_group_items(product_id);

-- Maintain group_type on insert/update of membership
CREATE OR REPLACE FUNCTION pim_group_items_set_type()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.group_id IS NULL THEN
    RETURN NEW;
  END IF;
  SELECT type INTO NEW.group_type FROM pim_product_groups WHERE id = NEW.group_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pim_group_items_biud_set_type ON pim_product_group_items;
CREATE TRIGGER pim_group_items_biud_set_type
BEFORE INSERT OR UPDATE ON pim_product_group_items
FOR EACH ROW EXECUTE FUNCTION pim_group_items_set_type();

-- Keep items’ group_type in sync if a group’s type ever changes
CREATE OR REPLACE FUNCTION pim_product_groups_after_update_items_type()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.type IS DISTINCT FROM OLD.type THEN
    UPDATE pim_product_group_items
       SET group_type = NEW.type
     WHERE group_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pim_product_groups_after_update_items_type ON pim_product_groups;
CREATE TRIGGER pim_product_groups_after_update_items_type
AFTER UPDATE OF type ON pim_product_groups
FOR EACH ROW EXECUTE FUNCTION pim_product_groups_after_update_items_type();

-- Enforce: at most one VARIANT group per product
CREATE UNIQUE INDEX IF NOT EXISTS uq_variant_membership_once
  ON pim_product_group_items (product_id)
  WHERE group_type = 'variant';

-- Products → Sellables (always)
CREATE OR REPLACE FUNCTION pim_products_after_change_sellable()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO pim_sellables(id, type) VALUES (NEW.id, 'product')
    ON CONFLICT DO NOTHING;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    DELETE FROM pim_sellables WHERE id = OLD.id AND type = 'product';
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pim_products_after_insert_sellable ON pim_products;
CREATE TRIGGER pim_products_after_insert_sellable
AFTER INSERT ON pim_products
FOR EACH ROW EXECUTE FUNCTION pim_products_after_change_sellable();

DROP TRIGGER IF EXISTS pim_products_after_delete_sellable ON pim_products;
CREATE TRIGGER pim_products_after_delete_sellable
AFTER DELETE ON pim_products
FOR EACH ROW EXECUTE FUNCTION pim_products_after_change_sellable();

-- Groups → Sellables (ONLY when type = 'bundle')
CREATE OR REPLACE FUNCTION pim_product_groups_after_change_sellable()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.type = 'bundle' THEN
      INSERT INTO pim_sellables(id, type) VALUES (NEW.id, 'bundle')
      ON CONFLICT DO NOTHING;
    END IF;
    RETURN NEW;

  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.type <> 'bundle' AND NEW.type = 'bundle' THEN
      INSERT INTO pim_sellables(id, type) VALUES (NEW.id, 'bundle')
      ON CONFLICT DO NOTHING;
    ELSIF OLD.type = 'bundle' AND NEW.type <> 'bundle' THEN
      DELETE FROM pim_sellables WHERE id = NEW.id AND type = 'bundle';
    END IF;
    RETURN NEW;

  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.type = 'bundle' THEN
      DELETE FROM pim_sellables WHERE id = OLD.id AND type = 'bundle';
    END IF;
    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS pim_product_groups_after_insert_sellable ON pim_product_groups;
CREATE TRIGGER pim_product_groups_after_insert_sellable
AFTER INSERT ON pim_product_groups
FOR EACH ROW EXECUTE FUNCTION pim_product_groups_after_change_sellable();

DROP TRIGGER IF EXISTS pim_product_groups_after_update_sellable ON pim_product_groups;
CREATE TRIGGER pim_product_groups_after_update_sellable
AFTER UPDATE ON pim_product_groups
FOR EACH ROW EXECUTE FUNCTION pim_product_groups_after_change_sellable();

DROP TRIGGER IF EXISTS pim_product_groups_after_delete_sellable ON pim_product_groups;
CREATE TRIGGER pim_product_groups_after_delete_sellable
AFTER DELETE ON pim_product_groups
FOR EACH ROW EXECUTE FUNCTION pim_product_groups_after_change_sellable();

-- Prices (polymorphic to sellables)
DROP TABLE IF EXISTS pim_prices;

CREATE TABLE pim_prices (
  id            SERIAL PRIMARY KEY,
  sellable_id   UUID NOT NULL,
  sellable_type pim_sellable_type NOT NULL,
  shipping_zone VARCHAR(5) NOT NULL,
  price         INTEGER NOT NULL,             -- minor units (e.g., cents)
  currency      CHAR(3) NOT NULL,
  price_type    pim_price_type NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMPTZ,
  published_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (sellable_id, sellable_type) REFERENCES pim_sellables(id, type) ON DELETE CASCADE,
  FOREIGN KEY (shipping_zone) REFERENCES pim_shipping_zones(shipping_zone),

  CONSTRAINT ck_price_nonnegative CHECK (price >= 0),
  CONSTRAINT ck_currency_iso CHECK (currency ~ '^[A-Z]{3}$'),

  UNIQUE (sellable_id, sellable_type, shipping_zone, currency, price_type, published_at)
);

DROP TRIGGER IF EXISTS pim_prices_before_update_set_updated_at ON pim_prices;
CREATE TRIGGER pim_prices_before_update_set_updated_at
BEFORE UPDATE ON pim_prices
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX IF NOT EXISTS idx_pim_prices_lookup
  ON pim_prices (sellable_type, sellable_id, shipping_zone, currency, price_type, published_at);

CREATE INDEX IF NOT EXISTS idx_pim_prices_latest
  ON pim_prices (sellable_type, sellable_id, shipping_zone, currency, price_type, published_at DESC);

-- Availability (polymorphic to sellables)
DROP TABLE IF EXISTS pim_availability;

CREATE TABLE IF NOT EXISTS pim_availability (
  id            SERIAL PRIMARY KEY,
  sellable_id   UUID NOT NULL,
  sellable_type pim_sellable_type NOT NULL,
  shipping_zone VARCHAR(5) NOT NULL,
  type          pim_availability_type NOT NULL,
  quantity      INTEGER NOT NULL,
  shipping_min  INTEGER NOT NULL,
  shipping_max  INTEGER NOT NULL,
  published_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (sellable_id, sellable_type) REFERENCES pim_sellables(id, type) ON DELETE CASCADE,
  FOREIGN KEY (shipping_zone) REFERENCES pim_shipping_zones(shipping_zone),

  CONSTRAINT check_shipping_min_max CHECK (shipping_min <= shipping_max),
  CONSTRAINT check_qty_by_type CHECK (
    (type = 'in_stock'     AND quantity IS NOT NULL AND quantity >= 0)
    OR (type = 'not_available' AND quantity = 0)
  ),

  UNIQUE (sellable_id, sellable_type, shipping_zone, published_at)
);

CREATE INDEX IF NOT EXISTS idx_pim_availability_lookup
  ON pim_availability (sellable_type, sellable_id, shipping_zone, published_at);

CREATE INDEX IF NOT EXISTS idx_pim_availability_latest
  ON pim_availability (sellable_type, sellable_id, shipping_zone, published_at DESC);
