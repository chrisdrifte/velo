/// <reference types="vite/client" />
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router';
import { PlausibleScript, TrackerProvider } from '@velo/tracker-react';

import { I18nProvider } from '@velo/i18n-react';
import { LanguageSelect } from '@velo/storefront-ui';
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
        <TrackerProvider>
          <LanguageSelect />
          <Outlet />
        </TrackerProvider>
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
          hasConsent={true}
          src={env.optional('VITE_PLAUSIBLE_SRC')}
          dataDomain={env.optional('VITE_PLAUSIBLE_DATA_DOMAIN')}
        />
      </body>
    </html>
  );
}
