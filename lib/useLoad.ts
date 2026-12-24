'use client';

import { useCallback, useEffect, useState } from 'react';

interface Result<T> {
  key: string;
  data?: T;
  failed?: boolean;
}

/** Fetch on mount and whenever `key` changes; ignores stale responses. */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result<T>>({ key: '' });
  const id = `${key}#${attempt}`;

  useEffect(() => {
    let live = true;
    load()
      .then((data) => live && setResult({ key: id, data }))
      .catch(() => live && setResult({ key: id, failed: true }));
    return () => {
      live = false;
    };
    // `load` is derived from `key`, so `id` covers every change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const current = result.key === id ? result : undefined;
  const status: 'loading' | 'error' | 'ready' = !current ? 'loading' : current.failed ? 'error' : 'ready';
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { data: current?.data, status, retry };
}
