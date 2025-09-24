import { Box, Container, Flex, Table } from '@radix-ui/themes';
import { HamburgerMenuIcon } from '@radix-ui/react-icons';
import { TableTitle } from './TableTitle';
import { listMenusQueryOptions } from '../api/handlers/listMenus/listMenusQueryOptions';
import { useSuspenseQuery } from '@tanstack/react-query';
import { MenuCreateDialog } from './MenuCreateDialog';
import { MenuEditButton } from './MenuEditButton';
import { MenuPublishButton } from './MenuPublishButton';
import { MenuDeleteButton } from './MenuDeleteButton';

type MenuSummaryData = {
  id: string;
  name: string;
  slug: string;
  language: string;
  updatedAt: string;
};

export function MenusTable() {
  const menusQuery = useSuspenseQuery(listMenusQueryOptions());
  const menus: MenuSummaryData[] = menusQuery.data;

  return (
    <Container p="8">
      <Flex justify="between" align="center">
        <TableTitle>
          <HamburgerMenuIcon className="size-8" />
          Menus
        </TableTitle>
      </Flex>

      <Box py="4">
        <Table.Root>
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>Name</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Slug</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Language</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>Last Updated</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell justify="end">
                <MenuCreateDialog />
              </Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {menus.map((menu) => {
              return (
                <Table.Row key={menu.id}>
                  <Table.RowHeaderCell>{menu.name}</Table.RowHeaderCell>
                  <Table.Cell>{menu.slug}</Table.Cell>
                  <Table.Cell>{menu.language}</Table.Cell>
                  <Table.Cell>
                    {new Date(menu.updatedAt).toLocaleDateString()}
                  </Table.Cell>

                  <Table.Cell justify="end">
                    <Flex gap="2" justify="end">
                      <MenuEditButton menuId={menu.id} />
                      <MenuPublishButton menuId={menu.id} />
                      <MenuDeleteButton menuId={menu.id} menuName={menu.name} />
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