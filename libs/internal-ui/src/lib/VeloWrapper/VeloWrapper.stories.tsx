import type { Meta, StoryObj } from '@storybook/react-vite';

import { VeloWrapper } from './VeloWrapper';

const meta = {
  title: 'Components/VeloWrapper',
  component: VeloWrapper,
  parameters: {
    layout: 'fullscreen',
    actions: { argTypesRegex: '^on[A-Z].*' },
  },
} satisfies Meta<typeof VeloWrapper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
