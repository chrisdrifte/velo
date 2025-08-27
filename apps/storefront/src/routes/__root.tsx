/// <reference types="vite/client" />

import { Content, Footer, Header } from '@velo/storefront-ui';
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router';

import { Language } from '@velo/i18n';
import { QueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import puckCss from '@measured/puck/puck.css?url';
import radixCss from '@radix-ui/themes/styles.css?url';
import tailwindCss from '../styles/tailwind.css?url';
import { useState } from 'react';

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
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
    links: [
      { rel: 'stylesheet', href: tailwindCss },
      { rel: 'stylesheet', href: puckCss },
      { rel: 'stylesheet', href: radixCss },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  const [currentLanguage] = useState<Language>('en');

  return (
    <html lang={currentLanguage}>
      <head>
        <HeadContent />
      </head>
      <body>
        <ReactQueryDevtools buttonPosition="bottom-left" />
        <TanStackRouterDevtools position="bottom-right" />

        <main>
          <Header />
          <Content>
            <Outlet />
          </Content>
          <Footer />
        </main>

        <Scripts />
      </body>
    </html>
  );
}
