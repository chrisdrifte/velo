import { ContextualData } from './types/ContextualData.js';
import { EventMap } from './types/EventMap.js';
import { EventName } from './types/EventName.js';

type Listener<T extends EventName> = {
  eventName: T;
  fn: ListenerFn<T>;
};

type ListenerFn<T extends EventName> = (
  eventData: EventMap[T],
  contextualData: ContextualData
) => void | Promise<void>;

const listeners = new Set<Listener<EventName>>([]);

function track<T extends EventName>(eventName: T, fn: ListenerFn<T>) {
  const listener = { eventName, fn } as Listener<EventName>;

  listeners.add(listener);

  return {
    abort: () => listeners.delete(listener),
  };
}

async function emit<T extends EventName>(
  eventName: T,
  eventData: EventMap[T],
  contextualData: ContextualData
) {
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
      await listener.fn(eventData, contextualData);
    }
  });

  return { eventName, eventData };
}

export const tracker = {
  track,
  emit,
};
