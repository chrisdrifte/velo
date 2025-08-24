import { PageSchema } from '../page/PageSchema';
import { SavePageDataSchema } from './SavePageDataSchema';
import { mutate } from '../../client/mutate';

export const savePageData = ({
  pageId,
  data,
}: {
  pageId: string;
  data: SavePageDataSchema['data'];
}) =>
  mutate('/pages/:pageId', { pageId }, { data }).then((result) =>
    PageSchema.parse(result),
  );
