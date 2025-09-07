import { Box, Container, Flex, Table } from '@radix-ui/themes';

import { ArrowTopRightIcon } from '@radix-ui/react-icons';
import { RedirectCreateDialog } from './RedirectCreateDialog';
import { RedirectEditDialog } from './RedirectEditDialog';
import { RedirectUnlinkDialog } from './RedirectUnlinkDialog';
import { TableTitle } from './TableTitle';
import { redirectsQueryOptions } from '../api/handlers/redirects/redirectsQueryOptions';
import { useSuspenseQuery } from '@tanstack/react-query';

export function RedirectsTable() {
  const redirectsQuery = useSuspenseQuery(redirectsQueryOptions);
  const redirects = redirectsQuery.data;

  return (
    <Container p="8">
      <Flex justify="between" align="center">
        <TableTitle>
          <ArrowTopRightIcon className="size-8" />
          Redirects
        </TableTitle>
      </Flex>

      <Box py="4">
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Language</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>From</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>To</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Type</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell justify="end" align="center">
                <RedirectCreateDialog />
              </Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {[...redirects].map((redirect) => {
              return (
                <Table.Row key={redirect.id}>
                  <Table.RowHeaderCell>{redirect.language}</Table.RowHeaderCell>
                  <Table.RowHeaderCell>{redirect.path}</Table.RowHeaderCell>
                  <Table.RowHeaderCell>{redirect.url}</Table.RowHeaderCell>
                  <Table.RowHeaderCell>{redirect.httpCode}</Table.RowHeaderCell>

                  <Table.Cell justify="end">
                    <Flex gap="2" justify="end">
                      <RedirectEditDialog
                        redirectId={redirect.id}
                        language={redirect.language}
                        path={redirect.path}
                        url={redirect.url}
                        httpCode={redirect.httpCode}
                      />

                      <RedirectUnlinkDialog
                        redirectId={redirect.id}
                        language={redirect.language}
                        path={redirect.path}
                        url={redirect.url}
                        httpCode={redirect.httpCode}
                      />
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
