import { Container } from '@radix-ui/themes';
import { DigitalAssetsManager } from '../components/DigitalAssetsManager';
import { Outlet } from '@tanstack/react-router';
import { PageRoutesTable } from '../components/PageRoutesTable';
import { PagesTable } from '../components/PagesTable';
import { RedirectsTable } from '../components/RedirectsTable';
import { MenusTable } from '../components/MenusTable';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Index,
});

export function Index() {
  return (
    <Container>
      <PagesTable />
      <MenusTable />
      <PageRoutesTable />
      <RedirectsTable />
      <DigitalAssetsManager />

      <Outlet />
    </Container>
  );
}
