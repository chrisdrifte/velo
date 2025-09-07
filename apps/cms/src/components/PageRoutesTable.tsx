import { Box, Container, Flex, Table } from '@radix-ui/themes';

import { Link2Icon } from '@radix-ui/react-icons';
import { PageRouteCreateDialog } from './PageRouteCreateDialog';
import { PageRoutesTableRow } from './PageRoutesTableRow';
import { TableTitle } from './TableTitle';
import { pageRoutesQueryOptions } from '../api/handlers/pageRoutes/pageRoutesQueryOptions';
import { useSuspenseQuery } from '@tanstack/react-query';

export function PageRoutesTable() {
  const pageRoutesQuery = useSuspenseQuery(pageRoutesQueryOptions);
  const pageRoutes = pageRoutesQuery.data;

  return (
    <Container p="8">
      <Flex justify="between" align="center">
        <TableTitle>
          <Link2Icon className="size-8" />
          Page Routes
        </TableTitle>
      </Flex>

      <Box py="4">
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Language</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Path</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Page</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell justify="end" align="center">
                <PageRouteCreateDialog />
              </Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {[...pageRoutes].map((pageRoute) => {
              return (
                <PageRoutesTableRow key={pageRoute.id} pageRoute={pageRoute} />
              );
            })}
          </Table.Body>
        </Table.Root>
      </Box>
    </Container>
  );
}
