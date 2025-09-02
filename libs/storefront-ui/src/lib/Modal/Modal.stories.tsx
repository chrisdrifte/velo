import type { Meta, StoryObj } from '@storybook/react-vite';

import { ModalsProvider } from './ModalsProvider';
import { Modal } from './Modal';
import { ModalContent } from './ModalContent';
import { ModalCloseButton } from './ModalCloseButton';

const meta = {
  component: Modal,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof Modal>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  decorators: [
    (Story) => (
      <ModalsProvider>
        Background content
        <Story />
      </ModalsProvider>
    ),
  ],
  args: {
    id: 'Primary',
    children: (
      <>
        <ModalCloseButton />
        <ModalContent>Modal content</ModalContent>
      </>
    ),
  },
};
