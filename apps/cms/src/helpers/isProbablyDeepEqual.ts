export function isProbablyDeepEqual(a: object, b: object) {
  return JSON.stringify(a) == JSON.stringify(b);
}
