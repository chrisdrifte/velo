import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AdminHeader, AdminHeaderLink } from './AdminHeader';

const scopeLinks: AdminHeaderLink[] = [
  {
    url: 'http://velo.localhost',
    label: 'Storefront',
  },
];

const languageNamesById = {
  de: 'DE',
  en: 'EN',
  es: 'FI',
  fr: 'FR',
  it: 'IT',
  nl: 'NL',
  pl: 'PL',
};

const devLinks: AdminHeaderLink[] = [
  {
    url: 'http://traefik.velo.localhost',
    label: 'Traefik',
  },
];

const docsLink: AdminHeaderLink = {
  url: 'http://docs.velo.localhost:9000/',
  label: 'Docs',
};
const meta = {
  title: 'Components/AdminHeader',
  component: AdminHeader,
  parameters: {
    layout: 'fullscreen',
    actions: { argTypesRegex: '^on[A-Z].*' },
  },
  args: {
    languageNamesById,
    onLogoClick: fn(),
    onLanguageChange: fn(),
    onAvatarClick: fn(),
  },
  argTypes: {
    languageNamesById: {
      table: { category: 'Config' },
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
    scopeLinks,
    currentScopeLabel: 'Storefront',
    currentLanguage: Object.keys(languageNamesById)[0],
    devLinks,
    docsLink,
    avatar: 'https://i.pravatar.cc/300',
  },
};
