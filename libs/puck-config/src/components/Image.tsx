import * as UI from '@velo/storefront-ui';

import { ComponentConfig, Fields } from '@measured/puck';

export type ImageProps = React.PropsWithChildren &
  UI.ImageProps & {
    widthType: 'px' | 'custom' | 'custom';
    heightType: 'px' | 'custom' | 'custom';
  };

export const Image: ComponentConfig<ImageProps> = {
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
      isRounded: {
        label: 'Corner style',
        type: 'radio',
        options: [
          { label: 'Normal', value: false },
          { label: 'Rounded', value: true },
        ],
      },
    } satisfies Fields<ImageProps>;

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

    if (data.props.widthType === 'px' && typeof data.props.width !== 'number') {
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
    isRounded: true,
  },
  render: UI.Image,
};
