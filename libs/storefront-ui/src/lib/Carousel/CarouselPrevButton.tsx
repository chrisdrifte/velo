import { CarouselControl } from './CarouselControl';
import clsx from 'clsx';
import { useCarousel } from './useCarousel';
import { useCarouselDict } from './useCarouselDict.gen';

export function CarouselPrevButton() {
  const d = useCarouselDict();

  const { variant, scrollPrev, canScrollPrev } = useCarousel();

  if (!canScrollPrev) {
    return null;
  }

  return (
    <button
      className={clsx(
        'absolute size-12 top-1/2 -translate-y-1/2',
        variant === 'inner' && 'left-0',
        variant === 'outer' && '-left-16',
      )}
      data-slot="carousel-next"
      onClick={scrollPrev}
    >
      <CarouselControl>
        ⇐ <div className="sr-only">{d('prev')}</div>
      </CarouselControl>
    </button>
  );
}
