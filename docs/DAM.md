# DAM System

A production-ready Digital Asset Management system for the Velo platform, providing image upload, storage, and retrieval capabilities.

## Architecture

### Components

- **apps/dam** - Nginx static file server for serving images with immutable caching
- **apps/dam-api** - NestJS API for uploading and managing assets
- **libs/dam-picker** - React component for browsing and selecting assets

### URL Structure

Assets are served using a predictable URL structure:
```
http://dam.example.com/{groupId}/{language}@{size}.{extension}
```

Example:
```
http://dam.example.com/6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7/en@original.jpg
```

## API Usage

### Upload an Asset

```bash
curl -X POST http://dam-api.velo.localhost/assets \
  -F "file=@image.jpg" \
  -F "language=en" \
  -F "groupId=optional-uuid"
```

Response:
```json
{
  "id": "0f9f2b3c-2b36-4a27-8a09-8fcb1b2b2d03",
  "groupId": "6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7",
  "originalName": "image.jpg",
  "nameSlug": "image",
  "language": "en",
  "format": "image/jpeg",
  "extension": "jpg",
  "sizeBytes": 1845321,
  "urls": {
    "original": "http://dam.velo.localhost/6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7/en@original.jpg"
  },
  "createdAt": "2025-09-10T12:34:56.000Z"
}
```

### List Assets

```bash
curl "http://dam-api.velo.localhost/assets?page=1&limit=20&language=en"
```

### API Documentation

When running in development mode, Swagger documentation is available at:
```
http://dam-api.velo.localhost/swagger
```

## React Component Usage

### MediaPicker Component

```tsx
import { MediaPicker, AssetData } from '@velo/dam-picker';

function MyComponent() {
  const handleAssetSelect = (asset: AssetData) => {
    console.log('Selected asset:', asset.urls.original);
  };

  return (
    <MediaPicker
      damApiBaseUrl="http://dam-api.velo.localhost"
      defaultLanguage="en"
      onSelect={handleAssetSelect}
    />
  );
}
```

### Props

- `damApiBaseUrl?: string` - Base URL for the DAM API (defaults to env var)
- `defaultLanguage?: string` - Default language for uploads (default: 'en')
- `allowMultiple?: boolean` - Allow multiple selection (default: false, not implemented in MVP)
- `onSelect(asset: AssetData): void` - Callback when an asset is selected

## File Support

### Supported Formats

- JPEG (`image/jpeg`)
- PNG (`image/png`)
- WebP (`image/webp`)
- GIF (`image/gif`)

### File Size Limits

- Maximum file size: 25MB (configurable via `DAM_MAX_UPLOAD_BYTES`)

## Database Schema

### Assets Table

```sql
CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL,
  original_name TEXT NOT NULL,
  name_slug TEXT NOT NULL,
  language VARCHAR(8) NOT NULL,
  format VARCHAR(16) NOT NULL,
  extension VARCHAR(8) NOT NULL,
  size_bytes BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Indexes

- `idx_assets_group_id` on (`group_id`)
- `idx_assets_language` on (`language`)
- `idx_assets_name_slug` on (`name_slug`)
- `idx_assets_created_at` on (`created_at DESC`)

## Storage

Files are stored in a Docker volume (`dam_uploads`) that is shared between the `dam-api` container (writes files) and `dam` container (serves files via Nginx).

## Performance & Caching

### Nginx Configuration

- Immutable caching headers (`Cache-Control: public, max-age=31536000, immutable`)
- Content-addressed URLs ensure cache safety
- Optimized for CDN integration

## Limitations (MVP)

The current implementation is a minimal viable product with the following intentional limitations:

- **No image resizing** - Only original files are stored and served
- **No tagging system** - Assets are organized by groups and languages only
- **No authentication** - Intended for private environments only
- **No background processing** - All operations are synchronous
- **No deletion endpoints** - Assets are permanent once uploaded
- **No image variants** - Future feature for different sizes/formats