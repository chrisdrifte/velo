/// <reference types="vite/client" />

import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useMatches,
  useNavigate,
} from '@tanstack/react-router';

import { AdminLayout } from '@velo/internal-layouts';
import { BackToDashboardButton } from '../components/BackToDashboardButton';
import { Flex } from '@radix-ui/themes';
import { Language } from '@velo/i18n';
import { PageEditButton } from '../components/PageEditButton';
import { PagePreviewButton } from '../components/PagePreviewButton';
import { QueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import { env } from '../env';
import puckCss from '@measured/puck/puck.css?url';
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
        title: 'Velo CMS',
      },
    ],
    links: [
      { rel: 'stylesheet', href: tailwindCss },
      { rel: 'stylesheet', href: puckCss },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');
  const navigate = useNavigate();

  const matches = useMatches();

  const getContextNav = () => {
    const current = matches.at(-1);

    switch (current?.routeId) {
      case '/page-edit/$pageId':
        return (
          <Flex gap="2" align="center">
            <BackToDashboardButton />
            <PagePreviewButton pageId={current.params.pageId} />
          </Flex>
        );

      case '/page-preview/$pageId':
        return (
          <Flex gap="2" align="center">
            <BackToDashboardButton />
            <PageEditButton pageId={current.params.pageId} />
          </Flex>
        );

      default:
        return;
    }
  };

  return (
    <AdminLayout
      contextNav={getContextNav()}
      scopeLinks={[
        { url: env.required('VITE_CMS_URL'), label: 'CMS' },
        { url: env.required('VITE_PIM_URL'), label: 'PIM' },
        { url: env.required('VITE_STOREFRONT_URL'), label: 'Storefront' },
      ]}
      currentScopeLabel="CMS"
      currentLanguage={currentLanguage}
      devLinks={
        env.optional('VITE_IS_DEV')
          ? [
              {
                url: env.required('VITE_TRAEFIK_DASHBOARD_URL'),
                label: 'Traefik',
              },
              {
                url: env.required('VITE_POSTGRES_DASHBOARD_URL'),
                label: 'Postgres',
              },
              {
                url: env.required('VITE_RABBITMQ_DASHBOARD_URL'),
                label: 'RabbitMQ',
              },
              { url: env.required('VITE_REDIS_DASHBOARD_URL'), label: 'Redis' },
            ]
          : undefined
      }
      docsLink={{ url: env.required('VITE_DOCS_URL'), label: 'Docs' }}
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
