/// <reference types="vite/client" />

import { Box, Flex, Text } from '@radix-ui/themes';
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useMatches,
  useNavigate,
} from '@tanstack/react-router';

import { AdminLayout } from '@velo/internal-layouts';
import { Language } from '@velo/i18n';
import { PageEditButton } from '../components/PageEditButton';
import { PagePreviewButton } from '../components/PagePreviewButton';
import { QueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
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

    if (!current) {
      return;
    }

    switch (current?.routeId) {
      case '/page-edit/$pageId':
        return (
          <Flex gap="2" align="center">
            <Box px="4">
              <Link to="/">
                <Text size="2" className="hover:underline">
                  Back to dashboard
                </Text>
              </Link>
            </Box>

            <Link
              to={`/page-preview/$pageId`}
              params={{ pageId: current.params.pageId }}
            >
              <PagePreviewButton />
            </Link>
          </Flex>
        );

      case '/page-preview/$pageId':
        return (
          <Flex gap="2" align="center">
            <Box px="4">
              <Link to="/">
                <Text size="2" className="hover:underline">
                  Back to dashboard
                </Text>
              </Link>
            </Box>

            <Link
              to={`/page-edit/$pageId`}
              params={{ pageId: current.params.pageId }}
            >
              <PageEditButton />
            </Link>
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
        { url: import.meta.env.VITE_CMS_URL, label: 'CMS' },
        { url: import.meta.env.VITE_PIM_URL, label: 'PIM' },
        { url: import.meta.env.VITE_STOREFRONT_URL, label: 'Storefront' },
      ]}
      currentScopeLabel="CMS"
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
