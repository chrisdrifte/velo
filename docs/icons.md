# Icons

Velo includes a tree-shakeable React icon library with automatic generation from SVG files.

## Overview

The icons system consists of two libraries:

- **`@velo/icons`** - React icon components
- **`@velo/icons-scripts`** - Generation scripts that convert SVG files into React components

## Usage

```tsx
import { AlertIcon, CheckIcon, type IconName, iconNames } from '@velo/icons';

function MyComponent() {
  return (
    <div>
      {/* Basic usage */}
      <AlertIcon className="size-6 text-red-500" />
      
      {/* With accessibility */}
      <CheckIcon title="Success" className="size-8 text-green-600" />
      
      {/* Dynamic icon selection */}
      {iconNames.map(name => (
        <span key={name}>{name}</span>
      ))}
    </div>
  );
}
```

## Adding Icons

1. Add PascalCase SVG files to `libs/icons/src/svgs/` (e.g., `Alert.svg`, `CheckCircle.svg`)
2. Run `nx run icons-scripts:sync`
3. Import the generated components with "Icon" suffix (e.g., `AlertIcon`, `CheckCircleIcon`)

## Features

### Tree-Shakeable

Only imported icons are included in your bundle:

```tsx
// ✅ Only AlertIcon component is bundled
import { AlertIcon } from '@velo/icons';

// ❌ Entire icons library is bundled
import * as Icons from '@velo/icons';
```

### Accessibility-First

Icons automatically handle accessibility:

```tsx
// Decorative (aria-hidden="true")
<AlertIcon className="size-6" />

// Labeled (role="img" with title)
<AlertIcon title="Warning message" />

// With aria-label
<AlertIcon aria-label="Warning" />

// With external label
<AlertIcon aria-labelledby="warning-text" />
```

### Tailwind Compatible

Icons work seamlessly with Tailwind CSS:

```tsx
<AlertIcon className="size-6 text-red-500 hover:text-red-700" />
<CheckIcon className="w-8 h-8 text-green-600 transition-colors" />
```

### TypeScript Support

Full TypeScript integration:

```tsx
import type { IconName } from '@velo/icons';

const iconName: IconName = 'AlertIcon'; // ✅ Type-safe
const invalidIcon: IconName = 'InvalidIcon'; // ❌ TypeScript error

// Available icons array
import { iconNames } from '@velo/icons';
console.log(iconNames); // ['AlertIcon', 'CheckIcon', 'CircleFillIcon', ...]
```

## Naming Conventions

### SVG Files

SVG files must be in PascalCase format:

- ✅ `Alert.svg` → `AlertIcon`
- ✅ `CheckCircle.svg` → `CheckCircleIcon`  
- ✅ `ArrowLeft.svg` → `ArrowLeftIcon`
- ❌ `alert.svg` → Error (not PascalCase)
- ❌ `arrow-left.svg` → Error (not PascalCase)
- ❌ `1Alert.svg` → Error (invalid component name)

The generation script throws an error for invalid file names rather than attempting to convert them.

### Component Names

All generated components have an "Icon" suffix for clarity and consistency:

- `Alert.svg` → `AlertIcon` component
- `Check.svg` → `CheckIcon` component  
- `CircleFill.svg` → `CircleFillIcon` component

## Special Processing

### Keep Colors (.keepcolor.svg)

Preserve original colors in the SVG:

```
Heart.keepcolor.svg → HeartIcon component (colors preserved)
```

### Raw Processing (.raw.svg)

Minimal processing for complex SVGs:

```
ComplexDiagram.raw.svg → ComplexDiagramIcon component (minimal SVGO processing)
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
2. **Validates naming** (must be PascalCase, throws error if not)
3. **Optimizes SVGs** using SVGO (configurable per file type)  
4. **Generates React components** using SVGR with "Icon" suffix
5. **Creates type definitions** with string literal unions
6. **Builds barrel exports** for tree-shaking

### Generated File Structure

```
libs/icons/src/lib/__generated__/
├── icons/
│   ├── AlertIcon.tsx
│   ├── CheckIcon.tsx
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

### Naming

- Use PascalCase for SVG files (`Alert.svg`, `CheckCircle.svg`)
- Avoid special characters and spaces
- Use descriptive names that clearly identify the icon

### Accessibility

- Provide `title` prop for informational icons
- Decorative icons use `aria-hidden="true"` by default
- Consider color contrast when customizing colors

### Performance

- Import only the icons you need for tree-shaking
- Use `currentColor` for theme-compatible icons  
- Prefer CSS for hover states over JavaScript

### SVG Optimization

- Start with clean, optimized SVGs
- Use `.keepcolor.svg` sparingly (increases file size)
- Use `.raw.svg` for complex illustrations that break with standard optimization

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

### Invalid File Names

The system will throw an error for invalid SVG file names:

```
❌ Skipping alert.svg: SVG file 'alert.svg' must be in PascalCase format
❌ Skipping arrow-left.svg: SVG file 'arrow-left.svg' must be in PascalCase format
```

Rename files to PascalCase format (e.g., `Alert.svg`, `ArrowLeft.svg`) and re-run sync.

## Examples

### Basic Usage

```tsx
import { AlertIcon, CheckIcon, XIcon } from '@velo/icons';

function StatusMessage({ type, message }: { type: 'success' | 'error' | 'warning', message: string }) {
  const icons = {
    success: CheckIcon,
    error: XIcon,
    warning: AlertIcon
  };
  
  const Icon = icons[type];
  return (
    <div className="flex items-center gap-2">
      <Icon className="size-5" />
      <span>{message}</span>
    </div>
  );
}
```

### Dynamic Icons

```tsx
import { iconNames, type IconName } from '@velo/icons';
import * as Icons from '@velo/icons';

function IconPicker({ selected, onSelect }: { selected: IconName, onSelect: (name: IconName) => void }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {iconNames.map(name => {
        const Icon = Icons[name];
        return (
          <button
            key={name}
            onClick={() => onSelect(name)}
            className={`p-2 rounded ${selected === name ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
          >
            <Icon className="size-6" />
          </button>
        );
      })}
    </div>
  );
}
```