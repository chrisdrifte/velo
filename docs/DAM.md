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
  "name": "image",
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

## React Component Usage

### DamPicker Component

```tsx
import { DamPicker, AssetData } from '@velo/dam-picker';

function MyComponent() {
  const handleAssetSelect = (asset: AssetData) => {
    console.log('Selected asset:', asset.urls.original);
  };

  return (
    <DamPicker onSelect={handleAssetSelect} />
  );
}
```

### Props

- `onSelect(asset: AssetData): void` - Callback when an asset is selected

## File Support

### Supported Formats

- JPEG (`image/jpeg`)
- PNG (`image/png`)
- WebP (`image/webp`)
- GIF (`image/gif`)

### File Size Limits

- Maximum file size: 25MB (configurable via `DAM_MAX_UPLOAD_BYTES`)

## Limitations (MVP)

The current implementation is a minimal viable product with the following intentional limitations:

- **No image resizing** - Only original files are stored and served
- **No tagging system** - Assets are organized by groups and languages only
- **No authentication** - Intended for private environments only
- **No background processing** - All operations are synchronous
- **No deletion endpoints** - Assets are permanent once uploaded
- **No image variants** - Future feature for different sizes/formats