import { createFileRoute, Link } from '@tanstack/react-router';
import { puckConfig } from '@velo/puck-config';
import { Render } from '@measured/puck';

export const Route = createFileRoute('/page-preview/$')({
  component: Preview,
});

function Preview() {
  const { _splat: path } = Route.useParams();

  const editPath =
    '/' +
    `${import.meta.env.BASE_URL}/page-edit/${path}`
      .split('/')
      .filter(Boolean)
      .join('/');

  return (
    <>
      <div>
        Path: {path} <Link to={editPath}>Edit</Link>
      </div>
      <Render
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
      />
    </>
  );
}
