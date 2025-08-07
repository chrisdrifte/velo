import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/')({
  component: Index,
});

// Render Puck editor
export function Index() {
  const [path, setPath] = useState('/');

  const handleSubmit = () => {
    window.location.href =
      '/' +
      `${import.meta.env.BASE_URL}/page-edit/${path}`
        .split('/')
        .filter(Boolean)
        .join('/');
  };

  return (
    <form>
      <fieldset>
        <label>
          Path:
          <input
            type="text"
            value={path}
            onChange={(e) => setPath(e.currentTarget.value)}
          />
        </label>
      </fieldset>
      <button type="button" onClick={handleSubmit}>
        Go to page
      </button>
    </form>
  );
}
