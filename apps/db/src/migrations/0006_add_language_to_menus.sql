-- Add language field to cms_menus and update constraints

-- Add language column to cms_menus
ALTER TABLE cms_menus 
ADD COLUMN language TEXT NOT NULL DEFAULT 'en';

-- Drop old unique constraint on slug
ALTER TABLE cms_menus 
DROP CONSTRAINT IF EXISTS cms_menus_slug_key;

-- Add new unique constraint on slug + language
ALTER TABLE cms_menus 
ADD CONSTRAINT uq_cms_menus_slug_language UNIQUE (slug, language);

-- Add language column to storefront_menus
ALTER TABLE storefront_menus 
ADD COLUMN language TEXT NOT NULL DEFAULT 'en';

-- Drop old unique constraint on slug
ALTER TABLE storefront_menus 
DROP CONSTRAINT IF EXISTS storefront_menus_slug_key;

-- Add new unique constraint on slug + language
ALTER TABLE storefront_menus 
ADD CONSTRAINT uq_storefront_menus_slug_language UNIQUE (slug, language);

-- Remove description column from cms_menus if it exists
ALTER TABLE cms_menus 
DROP COLUMN IF EXISTS description;