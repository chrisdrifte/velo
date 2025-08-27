import type { Meta, StoryObj } from '@storybook/react-vite';

import { Tagline } from './Tagline';

const meta = {
  component: Tagline,
  argTypes: {
    align: {
      control: { type: 'inline-radio' },
      options: ['left', 'center'],
      description: 'Horizontal alignment of the headline.',
      table: { type: { summary: "'left' | 'center'" } },
    },
  },
} satisfies Meta<typeof Tagline>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    align: 'left',
    children: 'Tagline',
  },
};
