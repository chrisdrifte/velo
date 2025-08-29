import type { Meta, StoryObj } from '@storybook/react-vite';

import { Columns } from './Columns';

const meta = {
  component: Columns,
  argTypes: {
    numColumns: {
      options: [1, 2, 3, 4],
      control: { type: 'inline-radio' },
      description: 'Number of columns to render.',
      table: {
        type: { summary: '1 | 2 | 3 | 4' },
      },
    },
    column1Size: {
      options: ['1fr', '2fr', '3fr', '4fr'],
      control: { type: 'inline-radio' },
      description: 'Column size',
      table: {
        type: { summary: '1fr | 2fr | 3fr | 4fr' },
      },
    },
    column2Size: {
      options: ['1fr', '2fr', '3fr', '4fr'],
      control: { type: 'inline-radio' },
      description: 'Column size',
      table: {
        type: { summary: '1fr | 2fr | 3fr | 4fr' },
      },
    },
    column3Size: {
      options: ['1fr', '2fr', '3fr', '4fr'],
      control: { type: 'inline-radio' },
      description: 'Column size',
      table: {
        type: { summary: '1fr | 2fr | 3fr | 4fr' },
      },
    },
    column4Size: {
      options: ['1fr', '2fr', '3fr', '4fr'],
      control: { type: 'inline-radio' },
      description: 'Column size',
      table: {
        type: { summary: '1fr | 2fr | 3fr | 4fr' },
      },
    },
  },
  args: {
    column1: <div>Column One</div>,
    column2: <div>Column Two</div>,
    column3: <div>Column Three</div>,
    column4: <div>Column Four</div>,
    column1Size: '1fr',
    column2Size: '1fr',
    column3Size: '1fr',
    column4Size: '1fr',
  },
} satisfies Meta<typeof Columns>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OneColumn: Story = {
  args: {
    numColumns: 1,
  },
};

export const TwoColumns: Story = {
  args: {
    numColumns: 2,
  },
};

export const ThreeColumns: Story = {
  args: {
    numColumns: 3,
  },
};

export const FourColumns: Story = {
  args: {
    numColumns: 4,
  },
};

export const EmptyMiddleColumns: Story = {
  args: {
    numColumns: 4,
    column1: <div>Column One</div>,
    column2: null,
    column3: undefined,
    column4: <div>Column Four</div>,
  },
};
