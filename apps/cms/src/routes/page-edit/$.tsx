// Route: /docs/{-$version}/$

import { Puck } from '@measured/puck';
import { createFileRoute, Link } from '@tanstack/react-router';
import { puckConfig } from '@velo/puck-config';

// Matches: /docs/extra/path, /docs/v2/extra/path
export const Route = createFileRoute('/page-edit/$')({
  component: DocsComponent,
});

function DocsComponent() {
  const { _splat: path } = Route.useParams();

  const previewPath =
    '/' +
    `${import.meta.env.BASE_URL}/page-preview/${path}`
      .split('/')
      .filter(Boolean)
      .join('/');

  return (
    <>
      <div>
        Path: {path} <Link to={previewPath}>Preview</Link>
      </div>
      <Puck
        config={puckConfig}
        data={{
          content: [
            {
              props: { children: 'Hello, world', id: 'id' },
              type: 'HeadingBlock',
            },
          ],
          root: {},
        }}
        onPublish={(data) => {
          console.log('Publish', data);
          return undefined;
        }}
      />
    </>
  );
}
