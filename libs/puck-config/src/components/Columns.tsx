import * as UI from '@velo/storefront-ui';

import type { ComponentConfig, Fields, Slot } from '@measured/puck';

export type ColumnsProps = Omit<UI.ColumnsProps, 'columns'> & {
  column1: Slot;
  column2?: Slot;
  column3?: Slot;
  column4?: Slot;
};

const fields: Fields<ColumnsProps> = {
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
};

export const Columns: ComponentConfig<ColumnsProps> = {
  fields,
  render: ({
    numColumns = 1,
    column1: Slot1,
    column2: Slot2,
    column3: Slot3,
    column4: Slot4,
  }) => {
    return (
      <UI.Columns
        numColumns={numColumns}
        column1={<Slot1 minEmptyHeight={256} />}
        column2={!!Slot2 && <Slot2 minEmptyHeight={256} />}
        column3={!!Slot3 && <Slot3 minEmptyHeight={256} />}
        column4={!!Slot4 && <Slot4 minEmptyHeight={256} />}
      />
    );
  },
};
