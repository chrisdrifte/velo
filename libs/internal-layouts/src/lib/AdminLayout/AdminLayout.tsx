import { AdminHeader, AdminHeaderLink, AdminWrapper } from '@velo/internal-ui';
import { Language, languages } from '@velo/i18n';

import { I18nProvider } from '@velo/i18n-react';
import { noop } from '@velo/helpers';

type AdminLayoutProps = React.PropsWithChildren<{
  contextNav?: React.ReactNode;
  scopeLinks?: AdminHeaderLink[];
  currentScopeLabel: string;
  currentLanguage: Language;
  devLinks?: AdminHeaderLink[];
  docsLink?: AdminHeaderLink;
  onLogoClick?: () => void;
  onLanguageChange?: (language: Language) => void;
}>;

export const AdminLayout = ({
  children,
  contextNav,
  scopeLinks,
  currentScopeLabel,
  currentLanguage,
  devLinks,
  docsLink,
  onLogoClick = noop,
  onLanguageChange = noop,
}: AdminLayoutProps) => {
  const languageNamesById = languages.reduce(
    (obj, language) => ({ ...obj, [language]: language.toUpperCase() }),
    {}
  );

  return (
    <I18nProvider language={currentLanguage} currency="eur">
      <AdminWrapper>
        <AdminHeader
          scopeLinks={scopeLinks}
          currentScopeLabel={currentScopeLabel}
          languageNamesById={languageNamesById}
          currentLanguage={currentLanguage}
          devLinks={devLinks}
          docsLink={docsLink}
          onLogoClick={onLogoClick}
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
