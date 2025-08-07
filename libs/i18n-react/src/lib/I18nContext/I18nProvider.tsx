import { I18nContext } from './I18nContext';
import { I18nContextValue } from './I18nContextValue';

export function I18nProvider({
  children,
  ...props
}: React.PropsWithChildren<I18nContextValue>) {
  return <I18nContext.Provider value={props}>{children}</I18nContext.Provider>;
}
