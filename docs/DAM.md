# DAM (Digital Asset Management) System

A production-ready Digital Asset Management system for the Velo platform, providing image upload, storage, and retrieval capabilities.

## Architecture

### Components

- **apps/dam** - Nginx static file server for serving images with immutable caching
- **apps/dam-api** - NestJS API for uploading and managing assets
- **libs/dam-picker** - React component for browsing and selecting assets

### URL Structure

Assets are served using a predictable URL structure:
```
http://dam.velo.localhost/{groupId}/{imageId}/{nameSlug}_original.{extension}
```

Example:
```
http://dam.velo.localhost/6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7/0f9f2b3c-2b36-4a27-8a09-8fcb1b2b2d03/summer-banner_original.png
```

## Local Development

### Prerequisites

1. Docker and Docker Compose
2. Node.js v22
3. npm

### Setup

1. Clone the repository and install dependencies:
```bash
npm ci
npm run sync
```

2. Start the development environment:
```bash
npm run dev
```

This will start:
- `dam.velo.localhost` - Static file server (Nginx)
- `dam-api.velo.localhost` - Upload and management API (NestJS)
- Database migrations will run automatically

### Environment Variables

The following environment variables are configured automatically:

- `DAM_API_PORT=3008` - Port for the DAM API
- `DAM_PUBLIC_BASE_URL=http://dam.velo.localhost` - Public URL for serving assets
- `DAM_UPLOAD_ROOT=/uploads` - Container path for file storage
- `DAM_MAX_UPLOAD_BYTES=26214400` - Maximum upload size (25MB)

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
    "original": "http://dam.velo.localhost/6d7b8d51-2e9e-4e9f-9d3f-1c1d9db5a9a7/0f9f2b3c-2b36-4a27-8a09-8fcb1b2b2d03/image_original.jpg"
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
import { MediaPicker, AssetDto } from '@velo/dam-picker';

function MyComponent() {
  const handleAssetSelect = (asset: AssetDto) => {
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
- `onSelect(asset: AssetDto): void` - Callback when an asset is selected

## File Support

### Supported Formats

- JPEG (`image/jpeg`)
- PNG (`image/png`)
- WebP (`image/webp`)
- GIF (`image/gif`)

### File Size Limits

- Maximum file size: 25MB (configurable via `DAM_MAX_UPLOAD_BYTES`)

### Validation

- File type validation based on MIME type
- File size validation
- Filename sanitization (slugified for URLs)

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

### Development & Staging

Files are stored in a Docker volume (`dam_uploads`) that is shared between:
- `dam-api` container (writes files)
- `dam` container (serves files via Nginx)

### Production Considerations

The current implementation uses local file storage but is designed to be easily replaceable with cloud storage (S3, etc.) by updating the `AssetsService`.

## Performance & Caching

### Nginx Configuration

- Immutable caching headers (`Cache-Control: public, max-age=31536000, immutable`)
- Content-addressed URLs ensure cache safety
- Optimized for CDN integration

### Database Performance

- Indexed queries for common lookup patterns
- Pagination support for large asset collections
- Efficient filtering by group, language, and search terms

## Limitations (MVP)

The current implementation is a minimal viable product with the following intentional limitations:

- **No image resizing** - Only original files are stored and served
- **No tagging system** - Assets are organized by groups and languages only
- **No authentication** - Intended for private environments only
- **No background processing** - All operations are synchronous
- **No deletion endpoints** - Assets are permanent once uploaded
- **No image variants** - Future feature for different sizes/formats

## Testing

### Unit Tests

```bash
# Test all DAM components
npm run test dam-api dam-picker

# Test specific component
npx nx test dam-api
npx nx test dam-picker
```

### Integration Testing

Use the Swagger UI at `http://dam-api.velo.localhost/swagger` to test API endpoints interactively.

## Troubleshooting

### Common Issues

1. **Upload fails with 413 error**: Check `DAM_MAX_UPLOAD_BYTES` configuration
2. **Files not accessible**: Ensure `dam_uploads` volume is properly mounted
3. **CORS errors**: Verify `DAM_PUBLIC_BASE_URL` matches your domain setup

### Health Checks

- DAM API: `http://dam-api.velo.localhost/`
- Nginx: `http://dam.velo.localhost/health`

### Logs

```bash
# View DAM API logs
docker compose logs dam-api-dev

# View Nginx logs  
docker compose logs dam
```