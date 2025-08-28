import clsx from 'clsx';

export type HorizontalLineProps = {
  size?: 0 | 2 | 4 | 8 | 16;
};

export const HorizontalLine = ({ size = 2 }: HorizontalLineProps) => {
  return (
    <hr
      className={clsx('bg-slate-300 w-full border-0 h-0.25', {
        'my-2': size === 2,
        'my-4': size === 4,
        'my-8': size === 8,
        'my-16': size === 16,
      })}
    />
  );
};
