// Route: /docs/{-$version}/$

import { createFileRoute } from '@tanstack/react-router';

// Matches: /docs/extra/path, /docs/v2/extra/path
export const Route = createFileRoute('/healthcheck')({
  component: HealthCheck,
});

function HealthCheck() {
  return 'OK';
}
