import * as UI from '@velo/storefront-ui';

import type { Config } from '@measured/puck';

export type PuckConfig = Config<{
  Container: React.PropsWithChildren;
  Heading: UI.HeadingProps & React.PropsWithChildren;
  HorizontalLine: never;
  Image: UI.ImageProps;
  ImageHero: UI.ImageHeroProps;
  Paragraph: UI.ParagraphProps & React.PropsWithChildren;
  ProductCarousel: UI.ProductCarouselProps;
  Section: React.PropsWithChildren;
  Tagline: UI.TaglineProps & React.PropsWithChildren;
}>;

export const puckConfig: PuckConfig = {
  components: {
    Container: {
      fields: {
        children: {
          type: 'slot',
        },
      },
      render: UI.Container,
    },
    Heading: {
      fields: {
        children: {
          type: 'text',
        },
        align: {
          label: 'Align',
          type: 'radio',
          options: [
            { label: 'Left', value: 'left' },
            { label: 'Center', value: 'center' },
          ],
        },
        uppercase: {
          label: 'Text case',
          type: 'radio',
          options: [
            { label: 'Normal', value: false },
            { label: 'Uppercase', value: true },
          ],
        },
      },
      render: UI.Heading,
    },
    HorizontalLine: {
      render: UI.HorizontalLine,
    },
    Image: {
      fields: {
        url: {
          type: 'text',
        },
        description: {
          type: 'textarea',
        },
      },
      defaultProps: {
        url: 'http://picsum.photos/250/250',
        description: 'Default image',
      },
      render: UI.Image,
    },
    ImageHero: {
      fields: {
        sliderItems: {
          type: 'array',
          arrayFields: {
            id: {
              type: 'text',
            },
            url: {
              type: 'text',
            },
            description: {
              type: 'textarea',
            },
          },
          getItemSummary: (item, i) => `Item ${item.id ?? i}`,
          defaultItemProps: {
            id: '',
            url: 'http://picsum.photos/250/250',
            description: 'Default image',
          },
        },
        asideItems: {
          type: 'array',
          arrayFields: {
            id: {
              type: 'text',
            },
            url: {
              type: 'text',
            },
            description: {
              type: 'textarea',
            },
          },
          getItemSummary: (item, i) => `Item ${item.id ?? i}`,
          defaultItemProps: {
            id: '',
            url: 'http://picsum.photos/250/250',
            description: 'Default image',
          },
        },
      },
      defaultProps: {
        sliderItems: [
          {
            id: '1',
            url: 'http://picsum.photos/250/250',
            description: 'Default image',
          },
        ],
        asideItems: [
          {
            id: '1',
            url: 'http://picsum.photos/250/250',
            description: 'Default image',
          },
          {
            id: '2',
            url: 'http://picsum.photos/250/250',
            description: 'Default image',
          },
          {
            id: '3',
            url: 'http://picsum.photos/250/250',
            description: 'Default image',
          },
        ],
      },
      resolveData: async ({ props }) => {
        return {
          props: {
            ...props,
            sliderItems: (props.sliderItems ?? []).map((item, i) => ({
              ...item,
              id: item.id ?? String(i + 1),
            })),
            asideItems: (props.asideItems ?? []).map((item, i) => ({
              ...item,
              id: item.id ?? String(i + 1),
            })),
          },
        };
      },
      render: UI.ImageHero,
    },
    Paragraph: {
      fields: {
        children: {
          type: 'textarea',
        },
        align: {
          label: 'Align',
          type: 'radio',
          options: [
            { label: 'Left', value: 'left' },
            { label: 'Center', value: 'center' },
          ],
        },
      },
      render: UI.Paragraph,
    },
    ProductCarousel: {
      fields: {
        items: {
          type: 'array',
          arrayFields: {
            id: {
              type: 'text',
            },
            imageUrl: {
              type: 'text',
            },
            heading: {
              type: 'text',
            },
            subheading: {
              type: 'text',
            },
            price: {
              type: 'text',
            },
            rrp: {
              type: 'text',
            },
          },
          getItemSummary: (item, i) =>
            `${item.subheading.slice(0, 18)}${item.subheading.length > 18 ? '...' : ''}`,
          defaultItemProps: {
            id: '',
            imageUrl: 'https://prd.place/400',
            heading: 'BRAND NAME',
            subheading: 'Thing LAS X300 feat. Koal Maq',
            price: '109,80 €',
            rrp: '259,80',
          },
          min: 4,
          max: 16,
        },
      },
      defaultProps: {
        items: [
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
        ],
      },
      resolveData: async ({ props }) => {
        return {
          props: {
            ...props,
            items: (props.items ?? []).map((item, i) => ({
              ...item,
              id: item.id ?? String(i + 1),
            })),
          },
        };
      },
      render: UI.ProductCarousel,
    },
    Section: {
      fields: {
        children: {
          type: 'slot',
        },
      },
      render: UI.Section,
    },
    Tagline: {
      fields: {
        children: {
          type: 'textarea',
        },
        align: {
          label: 'Align',
          type: 'radio',
          options: [
            { label: 'Left', value: 'left' },
            { label: 'Center', value: 'center' },
          ],
        },
      },
      render: UI.Tagline,
    },
  },
};
