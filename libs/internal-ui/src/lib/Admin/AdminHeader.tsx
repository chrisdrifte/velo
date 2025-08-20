import {
  Avatar,
  Box,
  Button,
  DropdownMenu,
  Flex,
  Heading,
  Section,
} from '@radix-ui/themes';

import { FileTextIcon } from '@radix-ui/react-icons';
import { noop } from '@velo/helpers';

export type AdminHeaderProps = React.PropsWithChildren<{
  scopeNamesById?: Record<string, string>;
  currentScope?: string;
  languageNamesById?: Record<string, string>;
  currentLanguage?: string;
  devLinks: { url: string; label: string }[];
  avatar?: string;
  avatarFallback?: string;
  onLogoClick?: () => void;
  onLanguageChange?: (language: string) => void;
  onScopeChange?: (scope: string) => void;
  onDocsClick?: () => void;
  onAvatarClick?: () => void;
}>;

export const AdminHeader = ({
  children,
  scopeNamesById = {},
  currentScope,
  languageNamesById = {},
  currentLanguage,
  devLinks = [],
  avatar,
  avatarFallback = 'V',
  onLogoClick = noop,
  onScopeChange = noop,
  onLanguageChange = noop,
  onDocsClick = noop,
  onAvatarClick = noop,
}: AdminHeaderProps) => {
  const selectedScope = currentScope ? scopeNamesById[currentScope] : undefined;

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
                {selectedScope}
                <DropdownMenu.TriggerIcon />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content>
              {Object.keys(scopeNamesById).map(
                (scope) =>
                  selectedScope !== scope && (
                    <DropdownMenu.Item
                      key={scope}
                      onClick={() => onScopeChange(scope)}
                    >
                      {scopeNamesById[scope]}
                    </DropdownMenu.Item>
                  )
              )}
            </DropdownMenu.Content>
          </DropdownMenu.Root>

          <Flex gap="2">
            {Object.keys(languageNamesById).map((language) => (
              <Button
                key={language}
                variant={language === currentLanguage ? 'solid' : 'soft'}
                color="green"
                onClick={() => onLanguageChange(language)}
              >
                {languageNamesById[language]}
              </Button>
            ))}
          </Flex>
        </Flex>

        <Flex justify="start" align="center" gap="4">
          <Box>{children}</Box>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger>
              <Button variant="soft" color="gray">
                Services
                <DropdownMenu.TriggerIcon />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Content>
              {Object.values(devLinks).map((infraLink) => (
                <DropdownMenu.Item
                  key={infraLink.url}
                  onClick={() => window.open(infraLink.url, '_blank')?.focus()}
                >
                  {infraLink.label}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Root>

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
