import { Carousel } from '../Carousel/Carousel';
import { CarouselContent } from '../Carousel/CarouselContent';
import { CarouselItem } from '../Carousel/CarouselItem';
import { CarouselNextButton } from '../Carousel/CarouselNextButton';
import { CarouselPrevButton } from '../Carousel/CarouselPrevButton';
import { Container } from '../Container/Container';
import { Product } from '../Product/Product';
import { ProductContent } from '../Product/ProductContent';
import { ProductImage } from '../Product/ProductImage';
import { ProductName } from '../Product/ProductName';
import { ProductPrice } from '../Product/ProductPrice';
import { Spacer } from '../Spacer/Spacer';

export type ProductCarouselItem = {
  id: string;
  imageUrl: string;
  heading: string;
  subheading: string;
  price: string;
  rrp?: string;
};

export type ProductCarouselProps = {
  items?: ProductCarouselItem[];
};

export const ProductCarousel = ({ items = [] }: ProductCarouselProps) => {
  return (
    <section role="banner">
      <Container>
        <Carousel variant="outer" opts={{ align: 'start' }}>
          <CarouselContent className="h-140 -ml-4">
            {items.map((item) => (
              <CarouselItem
                key={item.id}
                className="w-1/4 h-full basis-1/4 pl-4"
              >
                <Product
                  imageUrl={item.imageUrl}
                  heading={item.heading}
                  subheading={item.subheading}
                  price={item.price}
                  rrp={item.rrp}
                >
                  <ProductContent>
                    <ProductImage />
                    <ProductName />
                  </ProductContent>

                  <Spacer size={4} />

                  <ProductPrice />
                </Product>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevButton />
          <CarouselNextButton />
        </Carousel>
      </Container>
    </section>
  );
};
