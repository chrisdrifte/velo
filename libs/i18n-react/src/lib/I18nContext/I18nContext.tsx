import React from 'react';
import { I18nContextValue } from './I18nContextValue';
import { defaultI18nContextValue } from './defaultI18nContextValue';

export const I18nContext = React.createContext<I18nContextValue>(
  defaultI18nContextValue
);
