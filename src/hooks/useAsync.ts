import { useCallback, useEffect, useState } from 'react';

export type AsyncState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };

interface Settled<T> {
  result: Exclude<AsyncState<T>, { status: 'loading' }>;
  request: () => Promise<T>;
  attempt: number;
}

/**
 * Runs an async request and tracks its loading / success / error state.
 *
 * `request` must be stable between renders (a module-level function or a
 * `useCallback`). When it changes – e.g. a new route param – the request runs again.
 *
 * Loading is *derived*: if the last settled result belongs to an older request
 * (or an older retry attempt), we are loading. This avoids calling setState
 * synchronously inside the effect and avoids showing stale data.
 */
export function useAsync<T>(request: () => Promise<T>): AsyncState<T> & { retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    let ignore = false;

    request().then(
      (data) => {
        if (!ignore) setSettled({ result: { status: 'success', data }, request, attempt });
      },
      (error: unknown) => {
        if (ignore) return;
        const normalized = error instanceof Error ? error : new Error(String(error));
        setSettled({ result: { status: 'error', error: normalized }, request, attempt });
      },
    );

    // Ignore responses that arrive after the component unmounted or the request changed.
    return () => {
      ignore = true;
    };
  }, [request, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  const isCurrent = settled !== null && settled.request === request && settled.attempt === attempt;
  const state: AsyncState<T> = isCurrent ? settled.result : { status: 'loading' };

  return { ...state, retry };
}
