import { Flex, Headline } from '@radix-ui/themes';

export function TableTitle({ children }: React.PropsWithChildren) {
  return (
    <Headline>
      <Flex justify="start" align="center" gap="2" className="-translate-x-8">
        {children}
      </Flex>
    </Headline>
  );
}
