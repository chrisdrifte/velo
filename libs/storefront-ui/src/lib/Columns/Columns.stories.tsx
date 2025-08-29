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
  },
} satisfies Meta<typeof Columns>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OneColumn: Story = {
  args: {
    numColumns: 1,
    column1: <div>Column One</div>,
  },
};

export const TwoColumns: Story = {
  args: {
    numColumns: 2,
    columns: [
      { content: <div>Column One</div> },
      { content: <div>Column Two</div> },
    ],
  },
};

export const ThreeColumns: Story = {
  args: {
    numColumns: 3,
    columns: [
      { content: <div>Column One</div> },
      { content: <div>Column Two</div> },
      { content: <div>Column Three</div> },
    ],
  },
};

export const FourColumns: Story = {
  args: {
    numColumns: 4,
    columns: [
      { content: <div>Column One</div> },
      { content: <div>Column Two</div> },
      { content: <div>Column Three</div> },
      { content: <div>Column Four</div> },
    ],
  },
};

export const EmptyMiddleColumns: Story = {
  args: {
    numColumns: 4,
    columns: [
      { content: <div>Column One</div> },
      { content: null },
      { content: null },
      { content: <div>Column Four</div> },
    ],
  },
};

export const EmptyEdgeColumns: Story = {
  args: {
    numColumns: 4,
    columns: [
      { content: <div>Column One</div> },
      { content: <div>Column Two</div> },
    ],
  },
};
