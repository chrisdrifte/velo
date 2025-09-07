# @velo/icons - Tree-Shakeable React Icon Library

A comprehensive, tree-shakeable React icon library that automatically generates TypeScript components from SVG files.

## Features

- 🌳 **Tree-shakeable**: Only bundle the icons you use
- 🔒 **Type-safe**: Full TypeScript support with icon name unions
- ♿ **Accessible**: Built-in ARIA support and screen reader compatibility  
- 🎨 **Tailwind-friendly**: Works seamlessly with Tailwind CSS utilities
- 🔄 **Auto-generated**: Components generated from source SVG files
- 📦 **ESM + CJS**: Supports both module formats
- 🎯 **Customizable**: Size, color, and styling options

## Quick Start

```tsx
import { Alert, Check, type IconName } from '@velo/icons';

function MyComponent() {
  return (
    <div>
      {/* Basic usage with Tailwind */}
      <Alert className="size-6 text-red-500" />
      
      {/* With accessibility */}
      <Check title="Success" className="size-8 text-green-600" />
      
      {/* Custom sizing and colors */}
      <Alert size={24} color="#ef4444" />
    </div>
  );
}
```

## Development

### Adding New Icons

1. Add SVG files to `libs/icons/src/svgs/`
2. Run the generator: `nx run icons-scripts:sync`
3. Generated components appear in `libs/icons/src/lib/__generated__/`

### Generated Structure

```
libs/icons/src/lib/__generated__/
├── icons/           # Individual icon components
├── index.ts         # Barrel exports
└── names.ts         # TypeScript type definitions
```

## Running Tests

Run `nx test @velo/icons` to execute the unit tests via [Vitest](https://vitest.dev/).

See `EXAMPLES.tsx` for comprehensive usage examples.
