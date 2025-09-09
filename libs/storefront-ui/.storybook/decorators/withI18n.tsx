import { Currency } from '@velo/i18n-config';
import { Decorator } from '@storybook/react-vite';
import { I18nProvider } from '@velo/i18n-react';
import { Language } from '@velo/i18n';

type I18nGlobals = {
  currency: Currency;
  language: Language;
};

export const withI18n: Decorator = (Story, context) => {
  const { currency, language } = context.globals as I18nGlobals;

  return (
    <I18nProvider currency={currency} language={language}>
      <Story />
    </I18nProvider>
  );
};
