import { Container, Flex, Headline } from '@radix-ui/themes';

import { LightningBoltIcon } from '@radix-ui/react-icons';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Index,
});

function Index() {
  return (
    <Container p="8">
      <Flex justify="between" align="center">
        <Headline>
          <Flex justify="start" align="center" gap="2">
            <LightningBoltIcon className="size-8" />
            Products
          </Flex>
        </Headline>
      </Flex>
    </Container>
  );
}
