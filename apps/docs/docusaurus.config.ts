import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: 'Velo',
  tagline: 'Tour de ecommerce',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: 'https://docs.localhost:9000',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'chrisdrifte', // Usually your GitHub org/user name.
  projectName: 'velo', // Usually your repo name.

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: true,
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: 'Velo',
      items: [
        {
          href: '/docs/philosophy',
          label: 'Philosophy',
          position: 'left',
        },
        {
          href: '/docs/how-to',
          label: 'How to',
          position: 'left',
        },
        {
          href: '/docs/arch',
          label: 'Architecture',
          position: 'left',
        },
        {
          href: '/docs/cross-domain',
          label: 'Cross-domain',
          position: 'left',
        },
        {
          href: '/docs/cms',
          label: 'CMS',
          position: 'left',
        },
        {
          href: '/docs/pim',
          label: 'PIM',
          position: 'left',
        },
        {
          href: '/docs/storefront',
          label: 'Storefront',
          position: 'left',
        },
        {
          href: 'http://velo.localhost',
          label: 'Velo Storefront',
          position: 'right',
        },
        {
          href: 'https://github.com/chrisdrifte/velo',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    prism: {
      theme: prismThemes.dracula,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
