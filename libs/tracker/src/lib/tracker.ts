import { EventMap } from './types/EventMap.js';
import { EventName } from './types/EventName.js';

type Listener<T extends EventName> = {
  eventName: T;
  fn: (eventData: EventMap[T]) => void | Promise<void>;
};

const listeners = new Set<Listener<EventName>>([]);

function track<T extends EventName>(
  eventName: T,
  fn: (eventData: EventMap[T]) => void | Promise<void>
) {
  const listener = { eventName, fn } as Listener<EventName>;

  listeners.add(listener);

  return {
    abort: () => listeners.delete(listener),
  };
}

async function emit<T extends EventName>(eventName: T, eventData: EventMap[T]) {
  const schedule =
    typeof (globalThis as any).requestIdleCallback === 'function'
      ? (cb: () => void) =>
          new Promise((resolve) =>
            (globalThis as any).requestIdleCallback(() => resolve(cb()))
          )
      : (cb: () => void) =>
          new Promise((resolve) => setTimeout(() => resolve(cb()), 0));

  await schedule(async () => {
    for (const listener of listeners) {
      if (listener.eventName !== eventName) continue;
      await listener.fn(eventData);
    }
  });

  return { eventName, eventData };
}

export const tracker = {
  track,
  emit,
};
