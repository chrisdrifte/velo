import { Container } from '@radix-ui/themes';
import { createFileRoute } from '@tanstack/react-router';
import { MenusTable } from '../../components/MenusTable';

export const Route = createFileRoute('/menus/')({
  component: MenusIndex,
});

export function MenusIndex() {
  return (
    <Container>
      <MenusTable />
    </Container>
  );
}