export function toBuffer(json: unknown): Buffer {
  return Buffer.from(JSON.stringify(json));
}
