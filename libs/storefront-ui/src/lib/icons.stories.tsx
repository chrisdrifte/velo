import * as Icons from '@velo/icons';

import type { Meta, StoryObj } from '@storybook/react-vite';

import React from 'react';

const ALL_ICON_NAMES = Icons.iconNames
  .slice()
  .sort((a, b) => a.localeCompare(b));

const meta: Meta<typeof Gallery> = {
  title: 'IconsGallery',
  component: Gallery,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    size: {
      control: { type: 'range', min: 8, max: 128, step: 4 },
      description: 'Icon size (px or CSS size)',
    },
    color: {
      control: 'color',
      description: 'Icon stroke/fill color',
    },
  },
  args: {
    size: 24,
    color: 'currentColor',
  },
};

export default meta;

type GalleryProps = {
  size?: Icons.IconProps['size'];
  color?: Icons.IconProps['color'];
};

function Gallery({ size = 24, color = 'currentColor' }: GalleryProps) {
  const [query, setQuery] = React.useState('');

  const filteredNames = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? ALL_ICON_NAMES.filter((n) => n.toLowerCase().includes(q))
      : ALL_ICON_NAMES;
  }, [query]);

  return (
    <div className="min-h-screen w-full bg-white p-6 text-gray-900">
      <div className="mx-auto max-w-7xl">
        <div className="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="w-full sm:w-80">
            <label htmlFor="icon-search" className="sr-only">
              Search icons
            </label>
            <input
              id="icon-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.currentTarget.value)}
              placeholder="Search icons (e.g., chevron)"
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none placeholder:text-gray-400 focus:border-gray-300 focus:ring-2 focus:ring-gray-200"
            />
          </div>
        </div>

        {filteredNames.length === 0 ? (
          <div className="rounded-xl border border-gray-100 bg-gray-50 p-6 text-sm text-gray-600">
            No icons match “{query}”.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
            {filteredNames.map((iconName) => {
              const Icon = Icons[iconName];

              if (!Icon) {
                return null;
              }

              return (
                <div
                  key={iconName}
                  title={iconName}
                  className="flex flex-col items-center justify-center"
                >
                  <Icon size={size} color={color} aria-hidden="true" />
                  <span className="text-xs">{iconName}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

type Story = StoryObj<typeof Gallery>;

export const IconsGallery: Story = {
  render: (args) => <Gallery {...args} />,
};
