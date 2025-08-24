import type { Meta, StoryObj } from '@storybook/react-vite';

import { Container } from './Container';

const meta = {
  component: Container,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof Container>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
