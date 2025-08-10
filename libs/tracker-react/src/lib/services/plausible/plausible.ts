import { PlausibleEvent } from './types/PlausibleEvent';
import { PlausibleOptions } from './types/PlausibleOptions';

declare global {
  interface Window {
    plausible?: PlausibleFn;
  }
}

export type PlausibleArgs = [event: PlausibleEvent, options?: PlausibleOptions];

export type PlausibleFn = ((...args: PlausibleArgs) => void) & {
  q?: PlausibleArgs[];
};

/**
 * ```html
 * <script>window.plausible = window.plausible || function() { (window.plausible.q = window.plausible.q || []).push(arguments) }</script>
 * ```
 */
export function plausible(...args: PlausibleArgs) {
  if (typeof window.plausible !== 'function') {
    const queue: PlausibleArgs[] = [];
    const shim: PlausibleFn = (...args: PlausibleArgs) => {
      queue.push(args);
    };
    shim.q = queue;
    window.plausible = shim;
  }

  return window.plausible(...args);
}
