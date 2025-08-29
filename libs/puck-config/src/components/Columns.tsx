import * as UI from '@velo/storefront-ui';

import type { ComponentConfig, Slot } from '@measured/puck';

export type ColumnsProps = Omit<UI.ColumnsProps, 'columns'> & {
  column1: Slot;
  column2?: Slot;
  column3?: Slot;
  column4?: Slot;
};

export const Columns: ComponentConfig<ColumnsProps> = {
  fields: {
    numColumns: {
      type: 'radio',
      options: [
        { label: '1', value: 1 },
        { label: '2', value: 2 },
        { label: '3', value: 3 },
        { label: '4', value: 4 },
      ],
    },
    column1: {
      type: 'slot',
    },
    column2: {
      type: 'slot',
    },
    column3: {
      type: 'slot',
    },
    column4: {
      type: 'slot',
    },
    column1Size: {
      label: 'Column 1 size',
      type: 'radio',
      options: [
        { label: 'SM', value: '1fr' },
        { label: 'MD', value: '2fr' },
        { label: 'LG', value: '3fr' },
        { label: 'XL', value: '4fr' },
      ],
    },
    column2Size: {
      label: 'Column 2 size',
      type: 'radio',
      options: [
        { label: 'SM', value: '1fr' },
        { label: 'MD', value: '2fr' },
        { label: 'LG', value: '3fr' },
        { label: 'XL', value: '4fr' },
      ],
    },
    column3Size: {
      label: 'Column 3 size',
      type: 'radio',
      options: [
        { label: 'SM', value: '1fr' },
        { label: 'MD', value: '2fr' },
        { label: 'LG', value: '3fr' },
        { label: 'XL', value: '4fr' },
      ],
    },
    column4Size: {
      label: 'Column 4 size',
      type: 'radio',
      options: [
        { label: 'SM', value: '1fr' },
        { label: 'MD', value: '2fr' },
        { label: 'LG', value: '3fr' },
        { label: 'XL', value: '4fr' },
      ],
    },
  },
  defaultProps: {
    numColumns: 1,
    column1: [],
    column2: [],
    column3: [],
    column4: [],
    column1Size: '1fr',
    column2Size: '1fr',
    column3Size: '1fr',
    column4Size: '1fr',
  },
  render: ({
    column1: Slot1,
    column2: Slot2,
    column3: Slot3,
    column4: Slot4,
    ...props
  }) => {
    return (
      <UI.Columns
        column1={<Slot1 minEmptyHeight={256} />}
        column2={!!Slot2 && <Slot2 minEmptyHeight={256} />}
        column3={!!Slot3 && <Slot3 minEmptyHeight={256} />}
        column4={!!Slot4 && <Slot4 minEmptyHeight={256} />}
        {...props}
      />
    );
  },
};
