import { Box, Button, Container, Flex, Heading, Table } from '@radix-ui/themes';
import {
  DesktopIcon,
  FileIcon,
  FilePlusIcon,
  Pencil1Icon,
} from '@radix-ui/react-icons';
import { Link, Outlet } from '@tanstack/react-router';

import { createFileRoute } from '@tanstack/react-router';
import { pagesQueryOptions } from '../api/pages';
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
          <Button color="green" size="2">
            <FilePlusIcon />
            New
          </Button>
        </Box>
      </Flex>

      <Box py="4">
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Name</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Language</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Route</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell />
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {[...pages].map((page) => {
              return (
                <Table.Row key={page.id}>
                  <Table.RowHeaderCell>{page.name}</Table.RowHeaderCell>
                  <Table.RowHeaderCell></Table.RowHeaderCell>
                  <Table.RowHeaderCell></Table.RowHeaderCell>

                  <Table.Cell justify="end">
                    <Flex gap="2" justify="end">
                      <Link
                        to="/page-preview/$pageId"
                        params={{ pageId: page.id }}
                      >
                        <Button color="gray">
                          <DesktopIcon />
                          Preview
                        </Button>
                      </Link>

                      <Link
                        to="/page-edit/$pageId"
                        params={{ pageId: page.id }}
                      >
                        <Button>
                          <Pencil1Icon />
                          Edit
                        </Button>
                      </Link>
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
