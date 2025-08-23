export function toDevInternalUrl(input: string): string {
  try {
    const url = new URL(input);
    url.hostname = `${url.hostname}-dev`;
    return url.toString();
  } catch {
    // Not a URL? Return as-is
    return input;
  }
}
