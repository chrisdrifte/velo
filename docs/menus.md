# Menu Management

The CMS includes a complete menu management system that allows admins to create, edit, and publish hierarchical navigation menus.

## Features

- **Hierarchical Structure**: Support for nested menu items with unlimited depth
- **Draft vs Published**: Menus follow the same draft/publish pattern as pages
- **Event-Driven**: Publishing emits events consumed by the storefront
- **ETag Caching**: Efficient caching in the storefront API using content hashes

## Menu Structure

Each menu item supports:

```typescript
{
  id: string;           // Unique identifier
  label: string;        // Display text
  url: string;          // Link destination
  metadata?: object;    // Optional custom data
  children?: MenuItem[]; // Nested menu items
}
```

## CMS API Endpoints

### Create Menu
```
POST /menus
```

### List Menus
```
GET /menus
```

### Get Menu
```
GET /menus/:id
```

### Update Menu
```
PATCH /menus/:id
```

### Delete Menu
```
DELETE /menus/:id
```

### Publish Menu
```
POST /menus/:id/publish
```

## Storefront API

### Get Published Menu
```
GET /menus/:slug
```

Supports ETag caching using the content hash for efficient delivery.

## Events

When a menu is published, a `CmsMenuPublished@v1` event is emitted:

```typescript
{
  type: 'CmsMenuPublished@v1';
  eventId: string;
  slug: string;
  name: string;
  items: MenuItem[];
  contentHash: string;
  publishedAt: string;
  occurredAt: string;
}
```

The storefront worker consumes these events and updates the `storefront_menus` table.

## Database Schema

### cms_menus (drafts)
- `id` (uuid, PK)
- `name` (text)
- `slug` (text, unique)
- `description` (text, optional)
- `data` (jsonb) - array of MenuItem
- `created_at` (timestamptz)
- `updated_at` (timestamptz)

### storefront_menus (published)
- `id` (uuid, PK)
- `slug` (text, unique)
- `name` (text)
- `items` (jsonb) - array of MenuItem
- `content_hash` (text)
- `published_at` (timestamptz)
- `occurred_at` (timestamptz)