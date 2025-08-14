/// <reference types="vite/client" />

import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router';
import { VeloHeader, VeloWrapper } from '@velo/internal-ui';

import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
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
        title: 'Velo PIM',
      },
    ],
    links: [{ rel: 'stylesheet', href: tailwindCss }],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <VeloWrapper>
      <HeadContent />
      <VeloHeader initialScope="pim" initialLanguage="en" />
      <Outlet />
      <TanStackRouterDevtools />
      <Scripts />
    </VeloWrapper>
  );
}
