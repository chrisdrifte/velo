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
import { PagePublishButton } from '../components/PagePublishButton';
import { QueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import { publishPage } from '../api/handlers/publishPage/publishPage';
import puckCss from '@measured/puck/puck.css?url';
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
  const current = matches.at(-1);

  // publish page

  const [publishState, setPublishState] = useState<
    'none' | 'publishing' | 'published' | 'error'
  >('none');

  const getContextNav = () => {
    switch (current?.routeId) {
      case '/page-edit/$pageId':
        return (
          <Flex gap="2" align="center">
            <BackToDashboardButton />
          </Flex>
        );

      case '/page-preview/$pageId':
        const handlePublishPage = async () => {
          setPublishState('publishing');

          try {
            const result = await publishPage({ pageId: current.params.pageId });
            console.log(result);

            // give the user time to see the previous "publishing" state
            setTimeout(() => setPublishState('published'), 1_000);
          } catch (err) {
            setPublishState('error');
            console.error(err);
          }
        };

        return (
          <Flex gap="2" align="center">
            <BackToDashboardButton />
            <PageEditButton pageId={current.params.pageId} withText />
            <PagePublishButton
              state={publishState}
              onClick={handlePublishPage}
            />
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
        { url: viteEnv('CMS_URL_PUBLIC'), label: 'CMS' },
        { url: viteEnv('PIM_URL_PUBLIC'), label: 'PIM' },
        { url: viteEnv('STOREFRONT_URL_PUBLIC'), label: 'Storefront' },
      ]}
      currentScopeLabel="CMS"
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
