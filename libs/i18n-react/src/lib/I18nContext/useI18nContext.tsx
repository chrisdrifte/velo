import { useContext } from 'react';
import { I18nContext } from './I18nContext';
import { languages } from '@velo/i18n';
import { i18nConfig } from '@velo/i18n-config';
import { defaultI18nContextValue } from './defaultI18nContextValue';

export function useI18nContext() {
  const i18nContext = structuredClone(useContext(I18nContext));

  if (!i18nContext) {
    console.warn(
      'useI18nContext called outside of provider, falling back to default settings'
    );

    return defaultI18nContextValue;
  }

  if (!i18nConfig.currencies.includes(i18nContext.currency)) {
    console.warn(
      `Invalid currency ${i18nContext.currency}, falling back to ${defaultI18nContextValue.currency}`
    );

    i18nContext.currency = defaultI18nContextValue.currency;
  }

  if (!languages.includes(i18nContext.language)) {
    console.warn(
      `Invalid language ${i18nContext.language}, falling back to ${defaultI18nContextValue.language}`
    );

    i18nContext.language = defaultI18nContextValue.language;
  }

  return i18nContext;
}
