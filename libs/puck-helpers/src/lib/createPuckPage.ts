/** 
 * Creates a basic Puck page object with two heading components.
 * Used for generating default page structures in the CMS.
 */
export function createPuckPage({
  name,
  content,
}: {
  name: string;
  content: string;
}) {
  return {
    language: 'en',
    path: '',
    name,
    data: {
      content: [
        {
          type: 'Heading',
          props: {
            children: name,
            id: 'name',
          },
        },
        {
          type: 'Heading',
          props: {
            children: content,
            id: 'content',
          },
        },
      ],
      root: {},
    },
    contentHash: '',
    publishedAt: '1970-01-01T00:00:00.000Z',
  };
}
