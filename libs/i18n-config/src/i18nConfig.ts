import { currencies } from './data/currencies.js';
import { languages } from '@velo/i18n';

export type I18nConfig = typeof i18nConfig;

export const i18nConfig = {
  languages,
  currencies,
};
