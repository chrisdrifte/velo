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
          type: 'Headline',
          props: {
            children: name,
            id: 'name',
          },
        },
        {
          type: 'Headline',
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
