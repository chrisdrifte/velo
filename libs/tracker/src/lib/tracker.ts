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
  for (const listener of listeners) {
    if (listener.eventName !== eventName) {
      continue;
    }

    await listener.fn(eventData);
  }
}

export const tracker = {
  track,
  emit,
};
