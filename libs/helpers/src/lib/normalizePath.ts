export function normalizePath(path: string): string {
  if (!path) {
    return '/';
  }

  let p = path.trim();

  if (!p.startsWith('/')) {
    p = `/${p}`;
  }

  return p.replace(/\/{2,}/g, '/');
}
