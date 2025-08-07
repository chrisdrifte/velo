import { Dict, DictProps, useDict } from '@velo/i18n-react';

export type SliderDict = Dict<['prev', 'next']>;

export type SliderProps = {
  slides: string[];
} & DictProps<SliderDict>;

export function Slider({
  slides,
  dictLoader = (language) => import(`./${Slider.name}.${language}.json`),
}: SliderProps) {
  const d = useDict<SliderDict>({ key: Slider.name, loader: dictLoader });

  return (
    <ol>
      <button>{d('prev')}</button>
      {slides.map((slide, i) => (
        <li key={i}>{slide}</li>
      ))}
      <button>{d('next')}</button>
    </ol>
  );
}
