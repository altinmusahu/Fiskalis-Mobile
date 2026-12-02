import { useRef, useState } from 'react';

export type ActionResult<R> = { ok: true; value: R } | { ok: false; error: unknown };

/**
 * Wraps an async call for a view model: tracks `pending`, ignores a second
 * call while one is running, and returns a result instead of throwing.
 */
export function useAsyncAction<A extends unknown[], R>(fn: (...args: A) => Promise<R>) {
  const [pending, setPending] = useState(false);
  const running = useRef(false);

  const run = async (...args: A): Promise<ActionResult<R>> => {
    if (running.current) return { ok: false, error: new Error('busy') };
    running.current = true;
    setPending(true);
    try {
      return { ok: true, value: await fn(...args) };
    } catch (error) {
      return { ok: false, error };
    } finally {
      running.current = false;
      setPending(false);
    }
  };

  return { run, pending };
}
