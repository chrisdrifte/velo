import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AdminHeader } from './AdminHeader';

const scopeNamesById = {
  storefront: 'Storefront',
  cms: 'CMS',
  pim: 'PIM',
};

const languageNamesById = {
  de: 'DE',
  en: 'EN',
  es: 'FI',
  fr: 'FR',
  it: 'IT',
  nl: 'NL',
  pl: 'PL',
};

const devLinks: { url: string; label: string }[] = [
  {
    url: 'http://traefik.velo.localhost',
    label: 'Traefik',
  },
];

const meta = {
  title: 'Components/AdminHeader',
  component: AdminHeader,
  parameters: {
    layout: 'fullscreen',
    actions: { argTypesRegex: '^on[A-Z].*' },
  },
  args: {
    scopeNamesById,
    languageNamesById,
    onLogoClick: fn(),
    onLanguageChange: fn(),
    onScopeChange: fn(),
    onDocsClick: fn(),
    onAvatarClick: fn(),
  },
  argTypes: {
    scopeNamesById: {
      table: { category: 'Config' },
    },
    languageNamesById: {
      table: { category: 'Config' },
    },
    currentScope: {
      options: Object.keys(scopeNamesById),
      control: { type: 'inline-radio' },
    },
    currentLanguage: {
      options: Object.keys(languageNamesById),
      control: { type: 'inline-radio' },
    },
    onLogoClick: {
      control: false,
      table: { category: 'Events' },
    },
    onLanguageChange: {
      control: false,
      table: { category: 'Events' },
    },
    onScopeChange: {
      control: false,
      table: { category: 'Events' },
    },
    onDocsClick: {
      control: false,
      table: { category: 'Events' },
    },
    onAvatarClick: {
      control: false,
      table: { category: 'Events' },
    },
    children: {
      control: false,
      table: { category: 'Slots' },
    },
  },
} satisfies Meta<typeof AdminHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    currentScope: Object.keys(scopeNamesById)[0],
    currentLanguage: Object.keys(languageNamesById)[0],
    devLinks,
    avatar: 'https://i.pravatar.cc/300',
  },
};
