import { CarouselControl } from './CarouselControl';
import { ChevronIcon } from '@velo/icons';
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
      onClick={scrollNext}
    >
      <CarouselControl>
        <div className="sr-only">{d('next')}</div>
        <ChevronIcon className="size-8" />
      </CarouselControl>
    </button>
  );
}
