import { clsx } from 'clsx';

export type SpacerProps = {
  size?: 2 | 4 | 8 | 16;
};

export const Spacer = ({ size = 2 }: SpacerProps) => {
  return (
    <hr
      role="presentation"
      className={clsx('w-full border-0 bg-transparent', {
        'h-2': size === 2,
        'h-4': size === 4,
        'h-8': size === 8,
        'h-16': size === 16,
      })}
    />
  );
};
