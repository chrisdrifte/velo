function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);
}

const RUN_ID =
  process.env.CI && process.env.GITHUB_RUN_ID
    ? `ci-${process.env.GITHUB_RUN_ID}`
    : `local-${Date.now().toString(36)}`;

export function routeForTest(testTitle?: string): string {
  const head = testTitle ? slug(testTitle) : 'page';
  const rand = Math.random().toString(16).slice(2, 8);
  return `/e2e/${RUN_ID}/${head}-${rand}`;
}
