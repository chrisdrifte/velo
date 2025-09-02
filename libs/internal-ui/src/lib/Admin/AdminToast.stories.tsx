import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AdminToast } from './AdminToast';

const meta = {
  title: 'Components/AdminToast',
  component: AdminToast,
  parameters: {
    layout: 'fullscreen',
    actions: { argTypesRegex: '^on[A-Z].*' },
  },
  args: {
    duration: Infinity,
    isOpen: true,
    onIsOpenChange: fn(),
  },
} satisfies Meta<typeof AdminToast>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    variant: 'default',
    title: 'Default notification',
    children: <>Some content here</>,
  },
};

export const Info: Story = {
  args: {
    variant: 'info',
    title: 'Info notification',
    children: <>Some content here</>,
  },
};

export const Warning: Story = {
  args: {
    variant: 'warning',
    title: 'Warning',
    children: <>Some content here</>,
  },
};

export const Error: Story = {
  args: {
    variant: 'error',
    title: 'Error',
    children: <>Some content here</>,
  },
};

export const Success: Story = {
  args: {
    variant: 'success',
    title: 'Success notification',
    children: <>Some content here</>,
  },
};
