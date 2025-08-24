import { PageSchema } from '../page/PageSchema';
import { RenamePageSchema } from './RenamePageSchema';
import { mutate } from '../../client/mutate';

export const renamePage = ({
  pageId,
  name,
}: {
  pageId: string;
  name: RenamePageSchema['name'];
}) =>
  mutate('/pages/:pageId', { pageId }, { name }).then((result) =>
    PageSchema.parse(result),
  );
