/// <reference types="vite/client" />
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router';

import { I18nProvider } from '@velo/i18n-react';
import { LanguageSelect } from '@velo/storefront-ui';
import { PlausibleScript } from '@velo/tracker-react';
import type { ReactNode } from 'react';
import { env } from '../env.js';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'Velo Storefront',
      },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  const currency = 'eur';
  const language = 'en';

  return (
    <RootDocument>
      <I18nProvider currency={currency} language={language}>
        <LanguageSelect />
        <Outlet />
      </I18nProvider>
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />

        <PlausibleScript
          src={env.optional('PLAUSIBLE_SRC')}
          dataDomain={env.optional('PLAUSIBLE_DATA_DOMAIN')}
        />
      </body>
    </html>
  );
}
