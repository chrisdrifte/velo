import { clsx } from 'clsx';

type ColumnsProps = React.PropsWithChildren<{
  columns?: 1 | 2 | 3 | 4;
}>;

export const Columns = ({ children, columns = 1 }: ColumnsProps) => {
  return (
    <section
      className={clsx('grid gap-4', {
        'grid-cols-1': columns === 1,
        'grid-cols-2': columns === 2,
        'grid-cols-3': columns === 3,
        'grid-cols-4': columns === 4,
      })}
    >
      {children}
    </section>
  );
};
