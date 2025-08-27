import {
  Avatar,
  Box,
  Button,
  DropdownMenu,
  Flex,
  Headline,
  Section,
} from '@radix-ui/themes';

import { FileTextIcon } from '@radix-ui/react-icons';
import { noop } from '@velo/helpers';

export type AdminHeaderLink = { url: string; label: string };

export type AdminHeaderProps = React.PropsWithChildren<{
  scopeLinks?: AdminHeaderLink[];
  currentScopeLabel?: string;
  languageNamesById?: Record<string, string>;
  currentLanguage?: string;
  devLinks?: AdminHeaderLink[];
  docsLink?: AdminHeaderLink;
  avatar?: string;
  avatarFallback?: string;
  onLogoClick?: () => void;
  onLanguageChange?: (language: string) => void;
  onAvatarClick?: () => void;
}>;

export const AdminHeader = ({
  children,
  scopeLinks = [],
  currentScopeLabel,
  languageNamesById = {},
  currentLanguage,
  devLinks = [],
  docsLink,
  avatar,
  avatarFallback = 'V',
  onLogoClick = noop,
  onLanguageChange = noop,
  onAvatarClick = noop,
}: AdminHeaderProps) => {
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
          <Headline onClick={() => onLogoClick()} className="cursor-pointer">
            Velo
          </Headline>

          {!!scopeLinks.length && (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger>
                <Button variant="soft">
                  {currentScopeLabel}
                  <DropdownMenu.TriggerIcon />
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Content>
                {scopeLinks.map((link) => (
                  <DropdownMenu.Item
                    key={link.url}
                    onClick={() => (window.location.href = link.url)}
                  >
                    {link.label}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Root>
          )}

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

          {!!devLinks.length && (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger>
                <Button variant="soft" color="gray">
                  Dev
                  <DropdownMenu.TriggerIcon />
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Content>
                {devLinks.map((link) => (
                  <DropdownMenu.Item
                    key={link.url}
                    onClick={() => window.open(link.url, '_blank')?.focus()}
                  >
                    {link.label}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Root>
          )}

          {!!docsLink && (
            <Button
              variant="soft"
              color="gray"
              onClick={() => window.open(docsLink.url, '_blank')?.focus()}
            >
              <FileTextIcon />
              {docsLink.label}
            </Button>
          )}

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
