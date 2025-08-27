import clsx from 'clsx';

export function CarouselItem({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      className={clsx(
        'min-w-0 shrink-0 grow-0 basis-full rounded overflow-hidden flex',
        className,
      )}
      {...props}
    />
  );
}
