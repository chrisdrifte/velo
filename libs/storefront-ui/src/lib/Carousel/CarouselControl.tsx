import clsx from 'clsx';

export function CarouselControl({ children }: React.PropsWithChildren) {
  return (
    <div
      className={clsx(
        'size-full bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 cursor-pointer flex justify-center items-center',
      )}
    >
      {children}
    </div>
  );
}
