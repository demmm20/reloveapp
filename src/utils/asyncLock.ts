/**
 * PromiseDedup — keyed async deduplication (share-promise mode).
 *
 * When multiple callers invoke `run` with the same key while a call is
 * in-flight, they all share the same promise — `fn` is only executed once.
 *
 * ```
 * Caller A ──starts── fn() ───────────────── resolves ──▶ result
 * Caller B ──arrives while A runs── shares A's promise ──▶ same result
 * Caller C ──arrives while A runs── shares A's promise ──▶ same result
 * ```
 *
 * Use this for operations where re-running while in-flight is wasteful
 * (e.g. token refresh). This is NOT a serial queue — it does not run fn
 * N times for N callers.
 */
export class PromiseDedup {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private inflight = new Map<string, Promise<any>>();

  run<T>(key: string, fn: () => Promise<T>): Promise<T> {
    if (this.inflight.has(key)) {
      return this.inflight.get(key)!;
    }

    const promise = fn().finally(() => {
      this.inflight.delete(key);
    });

    this.inflight.set(key, promise);
    return promise;
  }
}

/** @deprecated renamed to PromiseDedup */
export const AsyncLock = PromiseDedup;
