import { SavePageData } from './SavePageData';
import { mutate } from '../../client/mutate';
import { pageSchema } from '../page/pageSchema';

export const savePage = ({
  pageId,
  data,
}: {
  pageId: string;
  data: SavePageData['data'];
}) =>
  mutate('/pages/:pageId', { pageId }, { data }).then((result) =>
    pageSchema.parse(result),
  );
