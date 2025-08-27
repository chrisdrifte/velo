/// <reference types="vite/client" />

import {
  Content,
  Footer,
  Header,
  Heading,
  HorizontalLine,
  ProductCarousel,
  Section,
} from '@velo/storefront-ui';
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router';

import { ImageHero } from '@velo/storefront-ui';
import { Language } from '@velo/i18n';
import { QueryClient } from '@tanstack/react-query';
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
        title: 'Velo Storefront',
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
  const [currentLanguage] = useState<Language>('en');

  return (
    <html lang={currentLanguage}>
      <head>
        <HeadContent />
      </head>
      <body>
        <main>
          <Header />
          <Content>
            <Section>
              <ImageHero
                sliderItems={[
                  {
                    id: '1',
                    url: 'https://picsum.photos/640/480',
                    description: 'image',
                  },
                  {
                    id: '2',
                    url: 'https://picsum.photos/640/480',
                    description: 'image',
                  },
                  {
                    id: '3',
                    url: 'https://picsum.photos/640/480',
                    description: 'image',
                  },
                ]}
                asideItems={[
                  {
                    id: '1',
                    url: 'https://picsum.photos/400/150',
                    description: 'image',
                  },
                  {
                    id: '2',
                    url: 'https://picsum.photos/400/150',
                    description: 'image',
                  },
                  {
                    id: '3',
                    url: 'https://picsum.photos/400/150',
                    description: 'image',
                  },
                ]}
              />
            </Section>

            <Section>
              <Heading uppercase>News and highlights</Heading>
              <ProductCarousel
                items={[
                  {
                    id: '1',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                  {
                    id: '2',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                  {
                    id: '3',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                  {
                    id: '4',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                  {
                    id: '5',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                  {
                    id: '6',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                ]}
              />
            </Section>

            <HorizontalLine />

            <Section>
              <Heading uppercase>Hot deals</Heading>
              <ProductCarousel
                items={[
                  {
                    id: '1',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                  {
                    id: '2',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                  {
                    id: '3',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                  {
                    id: '4',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                  {
                    id: '5',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                  {
                    id: '6',
                    imageUrl: 'https://prd.place/400',
                    heading: 'BRAND NAME',
                    subheading: 'Thing LAS X300 feat. Koal Maq',
                    price: '109,80 €',
                    rrp: '259,80',
                  },
                ]}
              />
            </Section>

            <Outlet />
          </Content>
          <Footer />
        </main>

        <Scripts />
      </body>
    </html>
  );
}
