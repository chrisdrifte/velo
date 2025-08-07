import { languages } from './data/languages';
import { currencies } from './data/currencies';

export type I18nConfig = typeof i18nConfig;

export const i18nConfig = {
  languages,
  currencies,
};
