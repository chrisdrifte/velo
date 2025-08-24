/// <reference types="vite/client" />

import { Content, Footer, Header } from '@velo/storefront-ui';
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useNavigate,
} from '@tanstack/react-router';

import { AdminLayout } from '@velo/internal-layouts';
import { Language } from '@velo/i18n';
import { QueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import puckCss from '@measured/puck/puck.css?url';
import radixCss from '@radix-ui/themes/styles.css?url';
import tailwindCss from '../styles/tailwind.css?url';
import { useState } from 'react';
import { viteEnv } from '@velo/env';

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
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');

  const navigate = useNavigate();

  return (
    <html lang={currentLanguage}>
      <head>
        <HeadContent />
      </head>
      <body>
        <AdminLayout
          scopeLinks={[
            { url: viteEnv('CMS_URL_PUBLIC'), label: 'CMS' },
            { url: viteEnv('PIM_URL_PUBLIC'), label: 'PIM' },
            { url: viteEnv('STOREFRONT_URL_PUBLIC'), label: 'Storefront' },
          ]}
          currentScopeLabel="Storefront"
          currentLanguage={currentLanguage}
          devLinks={[
            {
              url: viteEnv('TRAEFIK_DASHBOARD_URL_PUBLIC'),
              label: 'Traefik',
            },
            {
              url: viteEnv('POSTGRES_DASHBOARD_URL_PUBLIC'),
              label: 'Postgres',
            },
            {
              url: viteEnv('RABBITMQ_DASHBOARD_URL_PUBLIC'),
              label: 'RabbitMQ',
            },
            { url: viteEnv('REDIS_DASHBOARD_URL_PUBLIC'), label: 'Redis' },
          ]}
          docsLink={{ url: viteEnv('DOCS_URL_PUBLIC'), label: 'Docs' }}
          onLogoClick={() => {
            navigate({ to: '/$' });
          }}
          onLanguageChange={setCurrentLanguage}
        >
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
        </AdminLayout>
      </body>
    </html>
  );
}
