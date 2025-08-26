import { Box, Container, Flex, Table } from '@radix-ui/themes';

import { FileIcon } from '@radix-ui/react-icons';
import { PageCreateButton } from '../components/PageCreateButton';
import { PageEditButton } from './PageEditButton';
import { PagePreviewButton } from '../components/PagePreviewButton';
import { TableTitle } from './TableTitle';
import { pagesQueryOptions } from '../api/handlers/pages/pagesQueryOptions';
import { useSuspenseQuery } from '@tanstack/react-query';

export function PagesTable() {
  const pagesQuery = useSuspenseQuery(pagesQueryOptions);
  const pages = pagesQuery.data;

  return (
    <Container p="8">
      <Flex justify="between" align="center">
        <TableTitle>
          <FileIcon className="size-8" />
          Pages
        </TableTitle>
      </Flex>

      <Box py="4">
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Name</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell justify="end">
                <PageCreateButton />
              </Table.ColumnHeaderCell>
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
    </Container>
  );
}
