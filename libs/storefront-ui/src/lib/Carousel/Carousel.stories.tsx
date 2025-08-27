import type { Meta, StoryObj } from '@storybook/react-vite';

import { Container } from '../Container/Container';
import { Carousel } from './Carousel';
import { CarouselContent } from './CarouselContent';
import { CarouselItem } from './CarouselItem';
import { CarouselPrevButton } from './CarouselPrevButton';
import { CarouselNextButton } from './CarouselNextButton';

const meta = {
  component: Carousel,
  argTypes: {
    variant: {
      control: { type: 'inline-radio' },
      options: ['inner', 'outer'],
      description: 'Slide axis & matching layout',
    },
    setApi: { table: { disable: true } },
    opts: { table: { disable: true } },
    plugins: { table: { disable: true } },
  },
} satisfies Meta<typeof Carousel>;

export default meta;

type Story = StoryObj<typeof meta>;

const DummySlide = () => (
  <div className="size-full flex">
    <img
      src="https://picsum.photos/1200/400"
      alt="image"
      className="w-full h-100 object-fill"
    />
  </div>
);

export const Primary: Story = {
  decorators: [
    (Story) => (
      <Container>
        <Story></Story>
      </Container>
    ),
  ],
  args: {
    variant: 'outer',
    children: (
      <>
        <CarouselContent className="w-300">
          <CarouselItem>
            <DummySlide />
          </CarouselItem>

          <CarouselItem>
            <DummySlide />
          </CarouselItem>

          <CarouselItem>
            <DummySlide />
          </CarouselItem>

          <CarouselItem>
            <DummySlide />
          </CarouselItem>
        </CarouselContent>
        <CarouselPrevButton />
        <CarouselNextButton />
      </>
    ),
  },
};
