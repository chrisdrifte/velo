import type { Meta, StoryObj } from '@storybook/react-vite';

import { Header } from './Content';

const meta = {
  component: Header,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof Header>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
