# Icons

The Velo icons system provides a modern, accessible, tree-shakeable React icon library with automatic generation from SVG files.

## Overview

The icons system consists of two libraries:

- **`@velo/icons`** - The actual React icon components
- **`@velo/icons-scripts`** - Generation scripts that convert SVG files into React components

## Quick Start

### Using Icons

```tsx
import { Alert, Check, type IconName, iconNames } from '@velo/icons';

function MyComponent() {
  return (
    <div>
      {/* Basic usage */}
      <Alert className="size-6 text-red-500" />
      
      {/* With accessibility */}
      <Check title="Success" className="size-8 text-green-600" />
      
      {/* Dynamic icon selection */}
      {iconNames.map(name => (
        <span key={name}>{name}</span>
      ))}
    </div>
  );
}
```

### Adding New Icons

1. Add SVG files to `libs/icons/src/svgs/`
2. Run the generation script: `nx run icons-scripts:sync`
3. Import and use the generated components

## Features

### Tree-Shakeable

Only the icons you import are included in your bundle:

```tsx
// ✅ Only Alert component is bundled
import { Alert } from '@velo/icons';

// ❌ Entire icons library is bundled
import * as Icons from '@velo/icons';
```

### Accessibility-First

Icons automatically handle accessibility based on usage:

```tsx
// Decorative (aria-hidden="true")
<Alert className="size-6" />

// Labeled (role="img" with title)
<Alert title="Warning message" />

// With aria-label
<Alert aria-label="Warning" />

// With external label
<Alert aria-labelledby="warning-text" />
```

### Tailwind Compatible

Icons work seamlessly with Tailwind CSS:

```tsx
<Alert className="size-6 text-red-500 hover:text-red-700" />
<Check className="w-8 h-8 text-green-600 transition-colors" />
```

### TypeScript Support

Full TypeScript integration with string literal types:

```tsx
import type { IconName } from '@velo/icons';

const iconName: IconName = 'Alert'; // ✅ Type-safe
const invalidIcon: IconName = 'InvalidIcon'; // ❌ TypeScript error

// Available icons array
import { iconNames } from '@velo/icons';
console.log(iconNames); // ['Alert', 'Check', 'CircleFill', ...]
```

## Special SVG Naming

### Keep Colors (.keepcolor.svg)

Preserve original colors in the SVG:

```
Heart.keepcolor.svg → Heart component (colors preserved)
```

### Raw Processing (.raw.svg)

Minimal processing for complex SVGs:

```
ComplexDiagram.raw.svg → ComplexDiagram component (minimal SVGO processing)
```

## Component API

All generated icon components share the same interface:

```tsx
interface IconProps {
  // Size (applies to both width and height)
  size?: number | string;
  
  // Individual dimensions
  width?: number | string;
  height?: number | string;
  
  // Color (defaults to 'currentColor')
  color?: string;
  
  // Accessibility
  title?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  
  // Standard HTML attributes
  className?: string;
  style?: React.CSSProperties;
  onClick?: (event: React.MouseEvent) => void;
  // ... other HTML attributes
}
```

## Generation Process

The generation system automatically:

1. **Finds SVG files** in `libs/icons/src/svgs/`
2. **Sanitizes names** (converts kebab-case to PascalCase, handles reserved words)
3. **Optimizes SVGs** using SVGO (configurable per file type)
4. **Generates React components** using SVGR
5. **Creates type definitions** with string literal unions
6. **Builds barrel exports** for tree-shaking

### Generated File Structure

```
libs/icons/src/lib/__generated__/
├── icons/
│   ├── Alert.tsx
│   ├── Check.tsx
│   └── ...
├── index.ts     # Barrel exports
└── names.ts     # Type definitions
```

## Configuration

The generation process can be customized in `libs/icons-scripts/src/lib/config/config.ts`:

- **SVGO settings** for different file types
- **Output paths** and file structure
- **Component templates** and formatting

## Commands

```bash
# Generate icons from SVGs
nx run icons-scripts:sync

# Build the icons library
nx run icons:build

# Test the icons library
nx run icons:test

# Lint the icons library
nx run icons:lint
```

## Best Practices

### Naming Conventions

- Use PascalCase or kebab-case for SVG files
- Avoid special characters and spaces
- Use descriptive names: `arrow-right.svg` → `ArrowRight`

### Accessibility

- Always provide `title` prop for informational icons
- Use `aria-hidden="true"` (default) for decorative icons
- Consider color contrast when customizing colors

### Performance

- Import only the icons you need
- Use `currentColor` for theme-compatible icons
- Consider using CSS for hover states instead of JavaScript

### SVG Optimization

- Start with clean, optimized SVGs
- Use `.keepcolor.svg` sparingly (larger file size)
- Test `.raw.svg` for complex illustrations that break with optimization

## Troubleshooting

### Component Name Conflicts

If you get a component name conflict:

1. Check the generated `names.ts` file for existing names
2. Rename your SVG file to avoid the conflict
3. Re-run the generation script

### SVG Not Displaying

1. Check that the SVG has proper `viewBox` attribute
2. Verify the SVG is valid XML
3. Use `.raw.svg` suffix if optimization is causing issues

### TypeScript Errors

1. Ensure you're importing from `@velo/icons`
2. Check that the icon name exists in the generated types
3. Re-run generation after adding new SVGs

## Integration Examples

### With Design Systems

```tsx
// Size variants
const sizes = {
  sm: 'size-4',
  md: 'size-6', 
  lg: 'size-8'
};

function IconButton({ icon: Icon, size = 'md', ...props }) {
  return (
    <button className={`p-2 ${sizes[size]}`} {...props}>
      <Icon className={sizes[size]} />
    </button>
  );
}
```

### With State Management

```tsx
function StatusIcon({ status }: { status: 'success' | 'error' | 'warning' }) {
  const icons = {
    success: Check,
    error: X,
    warning: Alert
  };
  
  const Icon = icons[status];
  return <Icon className="size-5" />;
}
```

### Dynamic Loading

```tsx
// All icons are tree-shaken, so this is safe
const iconComponents = {
  Alert,
  Check,
  X,
  // ... other imports
};

function DynamicIcon({ name }: { name: IconName }) {
  const Icon = iconComponents[name];
  return Icon ? <Icon /> : null;
}
```