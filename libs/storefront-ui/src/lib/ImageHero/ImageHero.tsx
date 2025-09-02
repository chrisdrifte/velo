import { Carousel } from '../Carousel/Carousel';
import { CarouselContent } from '../Carousel/CarouselContent';
import { CarouselItem } from '../Carousel/CarouselItem';
import { CarouselNextButton } from '../Carousel/CarouselNextButton';
import { CarouselPrevButton } from '../Carousel/CarouselPrevButton';
import { Container } from '../Container/Container';

export type ImageHeroItem = {
  id: string;
  url: string;
  description: string;
};

export type ImageHeroProps = {
  sliderItems?: ImageHeroItem[];
  asideItems?: ImageHeroItem[];
};

export const ImageHero = ({
  sliderItems = [],
  asideItems = [],
}: ImageHeroProps) => {
  return (
    <section role="banner">
      <Container>
        <div className="grid gap-4" style={{ gridTemplateColumns: '2fr 1fr' }}>
          <Carousel
            variant="inner"
            className="h-120 overflow-hidden rounded-md"
          >
            <CarouselContent className="h-full">
              {sliderItems.map((item, i) => (
                <CarouselItem key={item.id} className="h-full">
                  <img
                    src={item.url}
                    alt={item.description}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 ? 'high' : 'low'}
                    className="size-full object-fit bg-slate-100"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevButton />
            <CarouselNextButton />
          </Carousel>

          <div className="grid grid-rows-3 h-120 gap-4">
            {asideItems.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="size-full flex overflow-hidden rounded-md"
              >
                <img
                  src={item.url}
                  alt={item.description}
                  className="size-full object-fit bg-slate-100"
                />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
};
