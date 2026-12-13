import { useEffect, useMemo, useRef } from 'react';
import { debounce } from '../utils/debounce';

/** Stable debounced callback that always invokes the latest `fn`. */
export function useDebouncedCallback<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  waitMs: number,
): ((...args: TArgs) => void) & { cancel: () => void } {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const debounced = useMemo(
    () =>
      debounce((...args: TArgs) => {
        fnRef.current(...args);
      }, waitMs),
    [waitMs],
  );

  useEffect(() => () => debounced.cancel(), [debounced]);

  return debounced;
}
