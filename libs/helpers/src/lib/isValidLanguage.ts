export function isValidLanguage(tag: string): boolean {
  if (tag === '**') {
    return true;
  }

  return /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(tag);
}
