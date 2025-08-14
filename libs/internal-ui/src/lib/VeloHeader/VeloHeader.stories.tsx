import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { languages } from '@velo/i18n';

import { VeloHeader } from './VeloHeader';

const meta = {
  title: 'Components/VeloHeader',
  component: VeloHeader,
  parameters: {
    layout: 'fullscreen',
    actions: { argTypesRegex: '^on[A-Z].*' },
  },
  args: {
    initialScope: 'storefront' as const,
    initialLanguage: 'en',
    onLanguageChange: fn(),
    onScopeChange: fn(),
    onDocsClick: fn(),
    onAvatarClick: fn(),
  },
  argTypes: {
    initialScope: {
      description: 'Initial active product scope.',
      options: ['storefront', 'cms', 'pim'] as const,
      control: { type: 'inline-radio' },
      table: {
        category: 'State',
        type: { summary: '"storefront" | "cms" | "pim"' },
        defaultValue: { summary: 'storefront' },
      },
    },
    initialLanguage: {
      description: 'Initial UI/content language.',
      options: languages,
      control: { type: 'select' },
      table: {
        category: 'State',
        type: { summary: 'Language' },
        defaultValue: { summary: 'en' },
      },
    },
    onLogoClick: {
      description: 'Fired when the logo is clicked changes.',
      control: false,
      table: { category: 'Events' },
    },
    onLanguageChange: {
      description: 'Fired when the language changes.',
      control: false,
      table: { category: 'Events' },
    },
    onScopeChange: {
      description: 'Fired when the scope changes.',
      control: false,
      table: { category: 'Events' },
    },
    onDocsClick: {
      description: 'Fired when the “Docs” button is clicked.',
      control: false,
      table: { category: 'Events' },
    },
    onAvatarClick: {
      description: 'Fired when the avatar is clicked.',
      control: false,
      table: { category: 'Events' },
    },
    children: {
      control: false,
      table: { category: 'Slots' },
    },
  },
} satisfies Meta<typeof VeloHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    initialScope: 'storefront',
    initialLanguage: 'en',
    avatar:
      'https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?&w=256&h=256&q=70&crop=focalpoint&fp-x=0.5&fp-y=0.3&fp-z=1&fit=crop',
  },
};
