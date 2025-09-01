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
import tailwindCss from '../styles/tailwind.css?inline';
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
  }),
  component: RootComponent,
});

function RootComponent() {
  const [currentLanguage] = useState<Language>('en');

  return (
    <html lang={currentLanguage}>
      <head>
        <HeadContent />
        <style>{tailwindCss}</style>
      </head>
      <body>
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
