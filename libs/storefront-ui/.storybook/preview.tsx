import { Language } from '@velo/i18n';
import { Currency } from '@velo/i18n-config';
import { withI18n } from './decorators/withI18n';
import './tailwind.css';

// typesafe definition if more currencies are added in the future
const currencyItems: Record<Currency, object> = {
  eur: { value: 'eur', title: 'EUR' },
  usd: { value: 'usd', title: 'USD' },
};

// typesafe definition if more languages are added in the future
const languageItems: Record<Language, object> = {
  en: { value: 'en', title: '🇬🇧 English' },
  es: { value: 'es', title: '🇪🇸 Spanish' },
};

export const globalTypes = {
  currency: {
    name: 'Currency',
    defaultValue: Object.keys(currencyItems).at(0),
    toolbar: {
      items: Object.values(currencyItems),
      showName: true,
      dynamicTitle: true,
    },
  },
  language: {
    name: 'Language',
    defaultValue: Object.keys(languageItems).at(0),
    toolbar: {
      items: Object.values(languageItems),
      showName: true,
      dynamicTitle: true,
    },
  },
};

export const decorators = [withI18n];
