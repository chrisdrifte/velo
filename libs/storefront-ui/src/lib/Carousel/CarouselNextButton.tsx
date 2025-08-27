import { CarouselControl } from './CarouselControl';
import clsx from 'clsx';
import { useCarousel } from './useCarousel';
import { useCarouselDict } from './useCarouselDict.gen';

export function CarouselNextButton() {
  const d = useCarouselDict();

  const { variant, scrollNext, canScrollNext } = useCarousel();

  if (!canScrollNext) {
    return null;
  }

  return (
    <button
      className={clsx(
        'absolute size-12 top-1/2 -translate-y-1/2 ',
        variant === 'inner' && 'right-0 ',
        variant === 'outer' && '-right-16',
      )}
      data-slot="carousel-next"
      onClick={scrollNext}
    >
      <CarouselControl>
        <div className="sr-only">{d('next')}</div> ⇒
      </CarouselControl>
    </button>
  );
}
