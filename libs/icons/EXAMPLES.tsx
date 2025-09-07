/**
 * Example usage of @velo/icons
 * 
 * This file demonstrates the key features of the icon library:
 * - Tree-shakeable imports
 * - TypeScript type safety
 * - Accessibility features
 * - Tailwind CSS compatibility
 * - Multiple icon variants
 */

import { 
  Alert, 
  Check, 
  CircleFill, 
  GradientCircle, 
  X,
  type IconName, 
  iconNames,
  type IconProps 
} from './src/index';

// Example 1: Basic usage with Tailwind classes
export function BasicExample() {
  return (
    <div className="flex gap-4">
      <Alert className="size-6 text-red-500" />
      <Check className="size-6 text-green-500" />
      <X className="size-6 text-gray-500" />
    </div>
  );
}

// Example 2: Accessibility with titles and labels
export function AccessibilityExample() {
  return (
    <div className="space-y-4">
      {/* Icon with title for tooltips */}
      <Alert title="Warning: Please check your input" className="size-8 text-amber-500" />
      
      {/* Icon with aria-label for screen readers */}
      <Check aria-label="Success" className="size-8 text-green-600" />
      
      {/* Decorative icon (hidden from screen readers) */}
      <CircleFill className="size-4 text-blue-500" />
    </div>
  );
}

// Example 3: Custom sizing and colors
export function CustomStylingExample() {
  return (
    <div className="flex items-center gap-6">
      {/* Small icons with em sizing */}
      <Alert size="1em" color="currentColor" />
      
      {/* Medium icons with pixel sizing */}
      <Check size={24} color="#10b981" />
      
      {/* Large icons with rem sizing */}
      <X size="2rem" color="hsl(0, 70%, 50%)" />
      
      {/* Gradient circle preserves original colors */}
      <GradientCircle size={32} />
    </div>
  );
}

// Example 4: TypeScript usage with icon names
export function TypeScriptExample() {
  const selectedIcon: IconName = 'Alert';
  
  return (
    <div>
      <p>Selected icon: {selectedIcon}</p>
      <p>Available icons: {iconNames.join(', ')}</p>
      <p>Total icons: {iconNames.length}</p>
    </div>
  );
}

// Example 5: Custom component with icon props
interface ButtonProps {
  icon: IconName;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
}

const iconComponents = {
  Alert,
  Check,
  CircleFill,
  GradientCircle,
  X,
} as const;

export function IconButton({ icon, children, variant = 'primary' }: ButtonProps) {
  const IconComponent = iconComponents[icon];
  
  return (
    <button
      className={`
        flex items-center gap-2 px-4 py-2 rounded-lg
        ${variant === 'primary' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800'}
      `}
    >
      <IconComponent size={16} />
      {children}
    </button>
  );
}

// Example 6: Responsive icons with different sizes
export function ResponsiveExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="text-center">
        <Alert className="size-4 md:size-6 lg:size-8 text-red-500 mx-auto" />
        <p className="text-sm mt-2">Small → Medium → Large</p>
      </div>
      
      <div className="text-center">
        <Check className="w-8 h-8 md:w-12 md:h-12 text-green-500 mx-auto" />
        <p className="text-sm mt-2">Custom responsive sizing</p>
      </div>
      
      <div className="text-center">
        <CircleFill className="size-6 md:size-10 text-blue-500 mx-auto" title="Responsive filled circle" />
        <p className="text-sm mt-2">With accessibility</p>
      </div>
    </div>
  );
}

// Example usage in a component
export default function ExampleApp() {
  return (
    <div className="p-8 space-y-8">
      <h1 className="text-2xl font-bold">@velo/icons Examples</h1>
      
      <section>
        <h2 className="text-lg font-semibold mb-4">Basic Usage</h2>
        <BasicExample />
      </section>
      
      <section>
        <h2 className="text-lg font-semibold mb-4">Accessibility Features</h2>
        <AccessibilityExample />
      </section>
      
      <section>
        <h2 className="text-lg font-semibold mb-4">Custom Styling</h2>
        <CustomStylingExample />
      </section>
      
      <section>
        <h2 className="text-lg font-semibold mb-4">TypeScript Integration</h2>
        <TypeScriptExample />
      </section>
      
      <section>
        <h2 className="text-lg font-semibold mb-4">Icon Buttons</h2>
        <div className="flex gap-4">
          <IconButton icon="Check" variant="primary">Save</IconButton>
          <IconButton icon="X" variant="secondary">Cancel</IconButton>
          <IconButton icon="Alert">Warning</IconButton>
        </div>
      </section>
      
      <section>
        <h2 className="text-lg font-semibold mb-4">Responsive Design</h2>
        <ResponsiveExample />
      </section>
    </div>
  );
}