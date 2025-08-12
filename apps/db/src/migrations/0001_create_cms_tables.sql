CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS cms_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  data JSONB NOT NULL
);

INSERT INTO cms_pages (name, data)
VALUES (
  'Untitled',
  '{
    "content": [
      {
        "props": { "children": "Hello, world", "id": "id" },
        "type": "HeadingBlock"
      }
    ],
    "root": {}
  }'::jsonb
);