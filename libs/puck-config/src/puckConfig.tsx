import * as UI from '@velo/storefront-ui';

import type { Config, Slot } from '@measured/puck';

import React from 'react';

export type PuckConfig = Config<{
  Container: React.PropsWithChildren & { children: Slot };
  Heading: UI.HeadingProps & React.PropsWithChildren;
  HorizontalLine: UI.HorizontalLineProps;
  Image: UI.ImageProps & {
    widthType: 'px' | 'custom' | 'custom';
    heightType: 'px' | 'custom' | 'custom';
  };
  ImageHero: UI.ImageHeroProps;
  Paragraph: UI.ParagraphProps & React.PropsWithChildren;
  ProductCarousel: UI.ProductCarouselProps;
  Section: React.PropsWithChildren & { children: Slot };
  Spacer: UI.SpacerProps;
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
      render: ({ children: Slot }) => (
        <UI.Container>
          <Slot minEmptyHeight={256} />
        </UI.Container>
      ),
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
      fields: {
        size: {
          label: 'Size',
          type: 'radio',
          options: [
            { label: 'None', value: 0 },
            { label: 'SM', value: 2 },
            { label: 'MD', value: 4 },
            { label: 'LG', value: 8 },
            { label: 'XL', value: 16 },
          ],
        },
      },
      defaultProps: {
        size: 0,
      },
      render: UI.HorizontalLine,
    },
    Image: {
      resolveFields: (data) => {
        const fields = {
          url: {
            label: 'URL',
            type: 'text',
          },
          description: {
            label: 'Description',
            type: 'textarea',
          },
          widthType: {
            label: 'Width Settings',
            type: 'radio',
            options: [
              { label: 'PX', value: 'px' },
              { label: 'Custom', value: 'custom' },
            ],
          },
          width:
            data.props.widthType === 'custom'
              ? {
                  label: 'Width',
                  type: 'text',
                }
              : {
                  label: 'Width',
                  type: 'radio',
                  options: [
                    { label: 'SM', value: 128 },
                    { label: 'MD', value: 256 },
                    { label: 'LG', value: 512 },
                    { label: 'XL', value: 1024 },
                  ],
                },
          heightType: {
            label: 'Height Settings',
            type: 'radio',
            options: [
              { label: 'PX', value: 'px' },
              { label: 'Custom', value: 'custom' },
            ],
          },
          height:
            data.props.heightType === 'custom'
              ? {
                  label: 'Height',
                  type: 'text',
                }
              : {
                  label: 'Height',
                  type: 'radio',
                  options: [
                    { label: 'SM', value: 64 },
                    { label: 'MD', value: 128 },
                    { label: 'LG', value: 256 },
                    { label: 'XL', value: 512 },
                  ],
                },
        };

        return fields;
      },
      resolveData: (data) => {
        let safeWidth = data.props.width;

        if (
          data.props.widthType === 'custom' &&
          typeof data.props.width !== 'string'
        ) {
          safeWidth = '100%';
        }

        if (
          data.props.widthType === 'px' &&
          typeof data.props.width !== 'number'
        ) {
          safeWidth = 1024;
        }

        let safeHeight = data.props.height;

        if (
          data.props.heightType === 'custom' &&
          typeof data.props.height !== 'string'
        ) {
          safeHeight = '100%';
        }

        if (
          data.props.heightType === 'px' &&
          typeof data.props.height !== 'number'
        ) {
          safeHeight = 256;
        }

        return {
          ...data,
          props: {
            ...data.props,
            width: safeWidth,
            height: safeHeight,
          },
        };
      },
      defaultProps: {
        url: 'http://picsum.photos/250/250',
        description: 'Default image',
        widthType: 'custom',
        heightType: 'px',
        width: '100%',
        height: 256,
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
            `${(item.subheading ?? '').slice(0, 18)}${item.subheading?.length > 18 ? '...' : ''}`,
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
      render: ({ children: Slot }) => (
        <UI.Section>
          <Slot minEmptyHeight={256} />
        </UI.Section>
      ),
    },
    Spacer: {
      fields: {
        size: {
          label: 'Size',
          type: 'radio',
          options: [
            { label: 'SM', value: 2 },
            { label: 'MD', value: 4 },
            { label: 'LG', value: 8 },
            { label: 'XL', value: 16 },
          ],
        },
      },
      defaultProps: {
        size: 4,
      },
      render: UI.Spacer,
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
