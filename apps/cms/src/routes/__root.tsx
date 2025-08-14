/// <reference types="vite/client" />

import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  useNavigate,
} from '@tanstack/react-router';
import { VeloHeader, VeloWrapper } from '@velo/internal-ui';

import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import puckCss from '@measured/puck/puck.css?url';
import tailwindCss from '../styles/tailwind.css?url';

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
  const navigate = useNavigate();

  return (
    <VeloWrapper>
      <HeadContent />
      <VeloHeader
        initialScope="cms"
        initialLanguage="en"
        onLogoClick={() => {
          navigate({ to: '/' });
        }}
      />
      <Outlet />
      <TanStackRouterDevtools />
      <Scripts />
    </VeloWrapper>
  );
}
