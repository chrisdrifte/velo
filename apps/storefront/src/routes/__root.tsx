/// <reference types="vite/client" />

import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useNavigate,
} from '@tanstack/react-router';
import { useEffect, useState } from 'react';

import { AdminLayout } from '@velo/internal-layouts';
import { Language } from '@velo/i18n';
import { QueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import puckCss from '@measured/puck/puck.css?url';
import radixCss from '@radix-ui/themes/styles.css?url';
import tailwindCss from '../styles/tailwind.css?url';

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
            { url: import.meta.env.VITE_CMS_URL, label: 'CMS' },
            { url: import.meta.env.VITE_PIM_URL, label: 'PIM' },
            { url: import.meta.env.VITE_STOREFRONT_URL, label: 'Storefront' },
          ]}
          currentScopeLabel="Storefront"
          currentLanguage={currentLanguage}
          devLinks={
            import.meta.env.VITE_IS_DEV
              ? [
                  {
                    url: import.meta.env.VITE_TRAEFIK_DASHBOARD_URL,
                    label: 'Traefik',
                  },
                  {
                    url: import.meta.env.VITE_POSTGRES_DASHBOARD_URL,
                    label: 'Postgres',
                  },
                  {
                    url: import.meta.env.VITE_RABBITMQ_DASHBOARD_URL,
                    label: 'RabbitMQ',
                  },
                  {
                    url: import.meta.env.VITE_REDIS_DASHBOARD_URL,
                    label: 'Redis',
                  },
                ]
              : undefined
          }
          docsLink={{ url: import.meta.env.VITE_DOCS_URL, label: 'Docs' }}
          onLogoClick={() => {
            navigate({ to: '/$' });
          }}
          onLanguageChange={setCurrentLanguage}
        >
          <ReactQueryDevtools buttonPosition="bottom-left" />
          <TanStackRouterDevtools position="bottom-right" />

          <Outlet />

          <Scripts />
        </AdminLayout>
      </body>
    </html>
  );
}
