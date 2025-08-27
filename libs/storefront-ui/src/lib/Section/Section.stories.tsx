import type { Meta, StoryObj } from '@storybook/react-vite';

import { Section } from './Section';

const meta = {
  component: Section,
} satisfies Meta<typeof Section>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: 'Section',
  },
};
