export function toDevInternalUrl(input: string): string {
  try {
    const url = new URL(input);
    url.hostname = `${url.hostname}-dev`;
    // Remove trailing slash to match schema defaults
    return url.toString().replace(/\/$/, '');
  } catch {
    // Not a URL? Return as-is
    return input;
  }
}
