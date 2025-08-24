import { Container } from '@radix-ui/themes';
import { Outlet } from '@tanstack/react-router';
import { PageRoutesTable } from '../components/PageRoutesTable';
import { PagesTable } from '../components/PagesTable';
import { RedirectsTable } from '../components/RedirectsTable';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Index,
});

export function Index() {
  return (
    <Container>
      <PagesTable />
      <PageRoutesTable />
      <RedirectsTable />

      <Outlet />
    </Container>
  );
}
