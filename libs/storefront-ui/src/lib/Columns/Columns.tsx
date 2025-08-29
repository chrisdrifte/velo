import { clsx } from 'clsx';

export type ColumnsProps = {
  numColumns?: 1 | 2 | 3 | 4;
  column1?: React.ReactNode;
  column2?: React.ReactNode;
  column3?: React.ReactNode;
  column4?: React.ReactNode;
};

export const Columns = ({
  numColumns = 1,
  column1,
  column2,
  column3,
  column4,
}: ColumnsProps) => {
  return (
    <section
      className={clsx('grid gap-4', {
        'grid-cols-1': numColumns === 1,
        'grid-cols-2': numColumns === 2,
        'grid-cols-3': numColumns === 3,
        'grid-cols-4': numColumns === 4,
      })}
    >
      {numColumns >= 1 && (column1 ?? <div />)}
      {numColumns >= 2 && (column2 ?? <div />)}
      {numColumns >= 3 && (column3 ?? <div />)}
      {numColumns >= 4 && (column4 ?? <div />)}
    </section>
  );
};
