import { RenamePageData } from './RenamePageData';
import { mutate } from '../../client/mutate';
import { pageSchema } from '../page/pageSchema';

export const renamePage = ({
  pageId,
  name,
}: {
  pageId: string;
  name: RenamePageData['name'];
}) =>
  mutate('/pages/:pageId', { pageId }, { name }).then((result) =>
    pageSchema.parse(result),
  );
