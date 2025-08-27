import type { Meta, StoryObj } from '@storybook/react-vite';

import { Container } from '../Container/Container';
import { Carousel } from './Carousel';
import { CarouselContent } from './CarouselContent';
import { CarouselItem } from './CarouselItem';
import { CarouselPrevButton } from './CarouselPrevButton';
import { CarouselNextButton } from './CarouselNextButton';
import { expect } from 'storybook/test';
import { Language } from 'libs/i18n/src/index.gen';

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
      className="w-full h-100 object-fit"
    />
  </div>
);

export const Primary: Story = {
  decorators: [
    (Story) => (
      <Container>
        <Story />
      </Container>
    ),
  ],
  args: {
    variant: 'outer',
    children: (
      <>
        <CarouselContent>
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

const getStoryDict = async (language: Language) => {
  const translations = {
    en: await import('./Carousel.en.json'),
    es: await import('./Carousel.es.json'),
  };

  const translation = translations[language as Language];
  const messages = translation.default ?? translation;

  const d = (key: keyof typeof messages) => {
    return messages[key];
  };
  return d;
};

export const TestMultipleSlides: Story = {
  decorators: [
    (Story) => (
      <Container>
        <Story />
      </Container>
    ),
  ],
  args: {
    variant: 'outer',
    children: (
      <>
        <CarouselContent>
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
  play: async ({ canvas, userEvent, globals }) => {
    const d = await getStoryDict(globals.language);

    const nextSelector = {
      name: new RegExp(d('next'), 'i'),
    };

    const prevSelector = {
      name: new RegExp(d('prev'), 'i'),
    };

    const nextBtn = () => canvas.queryByRole('button', nextSelector);

    const prevBtn = () => canvas.queryByRole('button', prevSelector);

    // prev button not visible on first slide
    // next button visible (more than one slide in test)
    await expect(prevBtn()).not.toBeInTheDocument();
    await expect(nextBtn()).toBeVisible();
    await expect(nextBtn()).toBeEnabled();

    // prev button visible when on middle slide
    // next button visible when on middle slide
    await userEvent.click(nextBtn()!);
    await expect(prevBtn()).toBeVisible();
    await expect(prevBtn()).toBeEnabled();

    // prev button returns to first slide
    await userEvent.click(prevBtn()!);
    await expect(prevBtn()).not.toBeInTheDocument();
    await expect(nextBtn()).toBeVisible();
    await expect(nextBtn()).toBeEnabled();

    // prev button visible (more than one slide in test)
    // next button not visible on last slide
    await userEvent.click(nextBtn()!);
    await userEvent.click(nextBtn()!);
    await expect(prevBtn()).toBeVisible();
    await expect(prevBtn()).toBeEnabled();
    await expect(nextBtn()).not.toBeInTheDocument();
  },
};

export const TestSingleSlide: Story = {
  decorators: [
    (Story) => (
      <Container>
        <Story />
      </Container>
    ),
  ],
  args: {
    variant: 'outer',
    children: (
      <>
        <CarouselContent>
          <CarouselItem>
            <DummySlide />
          </CarouselItem>
        </CarouselContent>

        <CarouselPrevButton />
        <CarouselNextButton />
      </>
    ),
  },
  play: async ({ canvas, globals }) => {
    const d = await getStoryDict(globals.language);

    const nextSelector = {
      name: new RegExp(d('next'), 'i'),
    };

    const prevSelector = {
      name: new RegExp(d('prev'), 'i'),
    };

    const nextBtn = () => canvas.queryByRole('button', nextSelector);

    const prevBtn = () => canvas.queryByRole('button', prevSelector);

    // prev button not visible on only slide
    // next button not visible on only slide
    await expect(prevBtn()).not.toBeInTheDocument();
    await expect(nextBtn()).not.toBeInTheDocument();
  },
};
