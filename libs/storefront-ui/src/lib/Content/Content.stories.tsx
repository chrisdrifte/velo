import type { Meta, StoryObj } from '@storybook/react-vite';

import { Content } from './Content';

const meta = {
  component: Content,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof Content>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
