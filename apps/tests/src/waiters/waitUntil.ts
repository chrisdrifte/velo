export async function waitUntil<T>(
  fn: () => Promise<T | boolean | null>,
  {
    timeoutMs = 30_000,
    intervalMs = 1_000,
    jitterMs = 200,
    onTick,
  }: {
    timeoutMs?: number;
    intervalMs?: number;
    jitterMs?: number;
    onTick?: (attempt: number, lastError?: unknown) => void;
  } = {}
): Promise<T | true> {
  const deadline = Date.now() + timeoutMs;
  let attempt = 0;
  let lastErr: unknown;

  while (Date.now() < deadline) {
    attempt++;
    try {
      const v = await fn();
      if (v === true || (v !== null && v !== false))
        return (v as T) ?? (true as const);
    } catch (e) {
      lastErr = e;
    }
    onTick?.(attempt, lastErr);
    const sleep = intervalMs + Math.floor(Math.random() * jitterMs);
    await new Promise((r) => setTimeout(r, sleep));
  }

  const msg =
    lastErr instanceof Error ? lastErr.message : String(lastErr ?? '');
  throw new Error(
    `waitUntil timed out after ${timeoutMs}ms. Last error: ${msg}`
  );
}
