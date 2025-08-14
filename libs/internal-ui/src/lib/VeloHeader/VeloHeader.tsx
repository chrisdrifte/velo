import {
  Avatar,
  Box,
  Button,
  DropdownMenu,
  Flex,
  Heading,
  Section,
} from '@radix-ui/themes';
import { Language, languages } from '@velo/i18n';

import { FileTextIcon } from '@radix-ui/react-icons';
import { noop } from '@velo/helpers';
import { useState } from 'react';

type Scope = 'storefront' | 'cms' | 'pim';

type VeloHeaderProps = React.PropsWithChildren<{
  initialScope?: Scope;
  initialLanguage?: Language;
  scope?: Scope;
  language?: Language;
  avatar?: string;
  avatarFallback?: string;
  onLogoClick?: () => void;
  onLanguageChange?: (language: Language) => void;
  onScopeChange?: (scope: Scope) => void;
  onDocsClick?: () => void;
  onAvatarClick?: () => void;
}>;

export const VeloHeader = ({
  children,
  initialScope,
  initialLanguage,
  scope,
  language,
  avatar,
  avatarFallback = 'V',
  onLogoClick = noop,
  onScopeChange = noop,
  onLanguageChange = noop,
  onDocsClick = noop,
  onAvatarClick = noop,
}: VeloHeaderProps) => {
  const [currentScope, setCurrentScope] = useState(initialScope);
  const selectedScope = scope || currentScope;

  if (!selectedScope) {
    throw new Error('Provide at least one of initialScope or scope');
  }

  const scopes: Scope[] = ['storefront', 'cms', 'pim'];

  const scopeLabels: Record<Scope, string> = {
    storefront: 'Storefront',
    cms: 'CMS',
    pim: 'PIM',
  };

  const [currentLanguage, setCurrentLanguage] = useState(initialLanguage);
  const selectedLanguage = language || currentLanguage;

  if (!selectedLanguage) {
    throw new Error('Provide at least one of initialLanguage or language');
  }

  return (
    <Section
      p="4"
      style={{
        backgroundColor: 'var(--gray-a2)',
        borderRadius: 'var(--radius-3)',
      }}
    >
      <Flex justify="between" align="center" gap="8">
        <Flex justify="start" align="center" gap="4">
          <Heading onClick={() => onLogoClick()} className="cursor-pointer">
            Velo
          </Heading>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger>
              <Button variant="soft">
                {scopeLabels[selectedScope]}
                <DropdownMenu.TriggerIcon />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content>
              {scopes.map(
                (scope) =>
                  selectedScope !== scope && (
                    <DropdownMenu.Item
                      onClick={() => {
                        setCurrentScope(scope);
                        onScopeChange(scope);

                        switch (scope) {
                          case 'storefront':
                            return (window.location.href = '/');

                          case 'cms':
                            return (window.location.href = '/cms');

                          case 'pim':
                            return (window.location.href = '/pim');
                        }
                      }}
                    >
                      {scopeLabels[scope]}
                    </DropdownMenu.Item>
                  )
              )}
            </DropdownMenu.Content>
          </DropdownMenu.Root>

          <Flex gap="2">
            {languages.map((language) => (
              <Button
                key={language}
                variant={language === selectedLanguage ? 'solid' : 'soft'}
                color="green"
                onClick={() => {
                  setCurrentLanguage(language);
                  onLanguageChange(language);
                }}
              >
                {language.toUpperCase()}
              </Button>
            ))}
          </Flex>
        </Flex>

        <Flex justify="start" align="center" gap="4">
          <Box>{children}</Box>

          <Button variant="soft" color="gray" onClick={() => onDocsClick()}>
            <FileTextIcon />
            Docs
          </Button>

          {avatar && (
            <Avatar
              src={avatar}
              fallback={avatarFallback}
              onClick={() => onAvatarClick()}
            />
          )}
        </Flex>
      </Flex>
    </Section>
  );
};
