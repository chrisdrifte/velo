import clsx from 'clsx';

export function CarouselControl({ children }: React.PropsWithChildren) {
  return (
    <button
      className={clsx(
        'size-full bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 cursor-pointer',
      )}
    >
      {children}
    </button>
  );
}
