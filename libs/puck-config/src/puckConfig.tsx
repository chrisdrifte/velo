import { Columns, ColumnsProps } from './components/Columns.js';
import { Container, ContainerProps } from './components/Container.js';
import { Heading, HeadingProps } from './components/Heading.js';
import {
  HorizontalLine,
  HorizontalLineProps,
} from './components/HorizontalLine.js';
import { Image, ImageProps } from './components/Image.js';
import { ImageHero, ImageHeroProps } from './components/ImageHero.js';
import { Paragraph, ParagraphProps } from './components/Paragraph.js';
import {
  ProductCarousel,
  ProductCarouselProps,
} from './components/ProductCarousel.js';
import { Section, SectionProps } from './components/Section.js';
import { Spacer, SpacerProps } from './components/Spacer.js';
import { Tagline, TaglineProps } from './components/Tagline.js';

import { Config } from '@measured/puck';

export type PuckConfig = Config<{
  Columns: ColumnsProps;
  Container: ContainerProps;
  Heading: HeadingProps;
  HorizontalLine: HorizontalLineProps;
  Image: ImageProps;
  ImageHero: ImageHeroProps;
  Paragraph: ParagraphProps;
  ProductCarousel: ProductCarouselProps;
  Section: SectionProps;
  Spacer: SpacerProps;
  Tagline: TaglineProps;
}>;

export const puckConfig: PuckConfig = {
  components: {
    Columns,
    Container,
    Heading,
    HorizontalLine,
    Image,
    ImageHero,
    Paragraph,
    ProductCarousel,
    Section,
    Spacer,
    Tagline,
  },
};
