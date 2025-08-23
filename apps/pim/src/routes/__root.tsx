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
        { url: viteEnv('CMS_URL_PUBLIC'), label: 'CMS' },
        { url: viteEnv('PIM_URL_PUBLIC'), label: 'PIM' },
        { url: viteEnv('STOREFRONT_URL_PUBLIC'), label: 'Storefront' },
      ]}
      currentScopeLabel="PIM"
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
