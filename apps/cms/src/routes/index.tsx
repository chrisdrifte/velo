import { Box, Container, Flex, Heading, Table } from '@radix-ui/themes';

import { FileIcon } from '@radix-ui/react-icons';
import { Outlet } from '@tanstack/react-router';
import { PageCreateButton } from '../components/PageCreateButton';
import { PageEditButton } from '../components/PageEditButton';
import { PagePreviewButton } from '../components/PagePreviewButton';
import { createFileRoute } from '@tanstack/react-router';
import { pagesQueryOptions } from '../cms-api';
import { useSuspenseQuery } from '@tanstack/react-query';

export const Route = createFileRoute('/')({
  component: Index,
});

export function Index() {
  const pagesQuery = useSuspenseQuery(pagesQueryOptions);
  const pages = pagesQuery.data;

  return (
    <Container p="8">
      <Flex justify="between" align="center">
        <Heading>
          <Flex justify="start" align="center" gap="2">
            <FileIcon className="size-8" />
            Pages
          </Flex>
        </Heading>

        <Box px="3">
          <PageCreateButton />
        </Box>
      </Flex>

      <Box py="4">
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Name</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell />
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {[...pages].map((page) => {
              return (
                <Table.Row key={page.id}>
                  <Table.RowHeaderCell>{page.name}</Table.RowHeaderCell>

                  <Table.Cell justify="end">
                    <Flex gap="2" justify="end">
                      <PagePreviewButton pageId={page.id} />
                      <PageEditButton pageId={page.id} />
                    </Flex>
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table.Root>
      </Box>

      <Outlet />
    </Container>
  );
}
