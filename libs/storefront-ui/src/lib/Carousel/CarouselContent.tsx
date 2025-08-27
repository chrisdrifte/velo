import clsx from 'clsx';
import { useCarousel } from './useCarousel';

export function CarouselContent({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  const { carouselRef } = useCarousel();

  return (
    <div
      ref={carouselRef}
      className="overflow-hidden h-full rounded-md"
      data-slot="carousel-content"
    >
      <div className={clsx('flex', className)} {...props} />
    </div>
  );
}
