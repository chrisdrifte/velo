import type { Meta, StoryObj } from '@storybook/react-vite';

import { Columns } from './Columns';

const meta = {
  component: Columns,
  argTypes: {
    columns: {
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
    columns: 1,
    children: (
      <>
        <div>Column One</div>
      </>
    ),
  },
};

export const TwoColumns: Story = {
  args: {
    columns: 2,
    children: (
      <>
        <div>Column One</div>
        <div>Column Two</div>
      </>
    ),
  },
};

export const ThreeColumns: Story = {
  args: {
    columns: 3,
    children: (
      <>
        <div>Column One</div>
        <div>Column Two</div>
        <div>Column Three</div>
      </>
    ),
  },
};

export const FourColumns: Story = {
  args: {
    columns: 4,
    children: (
      <>
        <div>Column One</div>
        <div>Column Two</div>
        <div>Column Three</div>
        <div>Column Four</div>
      </>
    ),
  },
};
