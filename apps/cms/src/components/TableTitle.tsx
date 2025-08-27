import { Flex, Heading } from '@radix-ui/themes';

export function TableTitle({ children }: React.PropsWithChildren) {
  return (
    <Heading>
      <Flex justify="start" align="center" gap="2" className="-translate-x-8">
        {children}
      </Flex>
    </Heading>
  );
}
