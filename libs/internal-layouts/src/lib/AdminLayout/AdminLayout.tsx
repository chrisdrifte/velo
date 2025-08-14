import { AdminHeader, AdminWrapper } from '@velo/internal-ui';
import { Language, languages } from '@velo/i18n';

import { I18nProvider } from '@velo/i18n-react';
import { noop } from '@velo/helpers';

type AdminLayoutProps = React.PropsWithChildren<{
  contextNav?: React.ReactNode;
  currentScope: 'cms' | 'pim' | 'storefront';
  currentLanguage: Language;
  onLogoClick?: () => void;
  onLanguageChange?: (language: Language) => void;
}>;

export const AdminLayout = ({
  children,
  contextNav,
  currentScope,
  currentLanguage,
  onLogoClick = noop,
  onLanguageChange = noop,
}: AdminLayoutProps) => {
  const scopeNamesById = {
    storefront: 'Storefront',
    cms: 'CMS',
    pim: 'PIM',
  };

  const languageNamesById = languages.reduce(
    (obj, language) => ({ ...obj, [language]: language.toUpperCase() }),
    {}
  );

  return (
    <I18nProvider language={currentLanguage} currency="eur">
      <AdminWrapper>
        <AdminHeader
          scopeNamesById={scopeNamesById}
          currentScope={currentScope}
          languageNamesById={languageNamesById}
          currentLanguage={currentLanguage}
          onLogoClick={onLogoClick}
          onScopeChange={(scope) => {
            switch (scope) {
              case 'storefront':
                return (window.location.href = '/');

              case 'cms':
                return (window.location.href = '/cms');

              case 'pim':
                return (window.location.href = '/pim');

              default:
                return;
            }
          }}
          onLanguageChange={(language) =>
            onLanguageChange(language as Language)
          }
        >
          {contextNav}
        </AdminHeader>
        {children}
      </AdminWrapper>
    </I18nProvider>
  );
};
