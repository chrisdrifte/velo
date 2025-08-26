import { Flex, Table } from '@radix-ui/themes';

import { EditButton } from './EditButton';
import { PageRouteSummarySchema } from '../api/handlers/pageRoutes/PageRouteSummarySchema';
import { UnlinkButton } from './UnlinkButton';
import { pageQueryOptions } from '../api/handlers/page/pageQueryOptions';
import { useSuspenseQuery } from '@tanstack/react-query';

export type PageRoutesTableRowProps = {
  pageRoute: PageRouteSummarySchema;
};

export function PageRoutesTableRow({ pageRoute }: PageRoutesTableRowProps) {
  const pageQuery = useSuspenseQuery(
    pageQueryOptions({ pageId: pageRoute.pageId }),
  );
  const page = pageQuery.data;

  return (
    <Table.Row>
      <Table.RowHeaderCell>{pageRoute.language}</Table.RowHeaderCell>
      <Table.RowHeaderCell>{pageRoute.path}</Table.RowHeaderCell>
      <Table.RowHeaderCell>{page.name}</Table.RowHeaderCell>

      <Table.Cell justify="end">
        <Flex gap="2" justify="end">
          <EditButton />
          <UnlinkButton />
        </Flex>
      </Table.Cell>
    </Table.Row>
  );
}
