/// <reference types="vite/client" />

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
        title: 'Velo PIM',
      },
    ],
    links: [{ rel: 'stylesheet', href: tailwindCss }],
  }),
  component: RootComponent,
});

function RootComponent() {
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');

  const navigate = useNavigate();

  return (
    <AdminLayout
      scopeLinks={[
        { url: import.meta.env.VITE_CMS_URL, label: 'CMS' },
        { url: import.meta.env.VITE_PIM_URL, label: 'PIM' },
        { url: import.meta.env.VITE_STOREFRONT_URL, label: 'Storefront' },
      ]}
      currentScopeLabel="PIM"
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
              { url: import.meta.env.VITE_REDIS_DASHBOARD_URL, label: 'Redis' },
            ]
          : undefined
      }
      docsLink={{ url: import.meta.env.VITE_DOCS_URL, label: 'Docs' }}
      onLogoClick={() => {
        navigate({ to: '/' });
      }}
      onLanguageChange={setCurrentLanguage}
    >
      <ReactQueryDevtools buttonPosition="bottom-left" />
      <TanStackRouterDevtools position="bottom-right" />

      <HeadContent />
      <Outlet />
      <Scripts />
    </AdminLayout>
  );
}
