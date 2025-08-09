import { useSliderDict } from './useSliderDict.gen';

export type SliderProps = {
  slides: string[];
};

export function Slider({ slides }: SliderProps) {
  const d = useSliderDict();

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
