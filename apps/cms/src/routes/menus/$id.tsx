import { Container } from '@radix-ui/themes';
import { createFileRoute } from '@tanstack/react-router';
import { MenuEditor } from '../../components/MenuEditor';

export const Route = createFileRoute('/menus/$id')({
  component: MenuEdit,
});

export function MenuEdit() {
  const { id } = Route.useParams();
  
  return (
    <Container>
      <MenuEditor menuId={id} />
    </Container>
  );
}