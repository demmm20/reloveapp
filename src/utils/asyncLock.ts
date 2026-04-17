/**
 * AsyncLock — keyed async deduplication (share-promise mode).
 *
 * Prevents duplicate async work for the same logical key. When multiple
 * callers call `runExclusive` with the **same key** while a previous call is
 * still in-flight, they all receive the **same promise** rather than each
 * triggering their own execution.
 *
 * ## Modes
 *
 * ### Share-promise (dedup) — current behaviour
 * ```
 * Caller A ──starts── fn() ──────────────────── resolves ──▶ result
 * Caller B ──arrives while A runs── shares A's promise ────▶ same result
 * Caller C ──arrives while A runs── shares A's promise ────▶ same result
 * ```
 * All concurrent callers for the same key get the same result.
 * Use this when re-running `fn()` for in-flight duplicates is wasteful
 * (e.g. token refresh, cached API calls).
 *
 * ### Queue (sequential) — NOT implemented here
 * ```
 * Caller A ──starts── fn() ── resolves ──▶ result-A
 * Caller B ──waits for A── then starts── fn() ── resolves ──▶ result-B
 * ```
 * Each caller gets their own independent execution, serialised one-by-one.
 * Use this when every call must run but order/isolation matters
 * (e.g. write operations, state mutations).
 *
 * ## Example
 * ```ts
 * const lock = new AsyncLock();
 *
 * // All three resolve with the same value from a single network request
 * const [a, b, c] = await Promise.all([
 *   lock.runExclusive("refresh", fetchToken),
 *   lock.runExclusive("refresh", fetchToken),
 *   lock.runExclusive("refresh", fetchToken),
 * ]);
 * ```
 */
export class AsyncLock {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private locks = new Map<string, Promise<any>>();

  /**
   * Run `fn` exclusively under `key`.
   *
   * - If no call for `key` is currently in-flight: executes `fn()`, stores
   *   its promise, and removes it from the map upon settlement.
   * - If a call for `key` is already in-flight: returns the **existing**
   *   promise (share-promise / dedup). `fn` is **not** called again.
   *
   * @param key  Logical identifier for the lock (e.g. `"token-refresh"`).
   * @param fn   Async factory to execute if no in-flight call exists.
   * @returns    The in-flight or newly created promise.
   */
  runExclusive<T>(key: string, fn: () => Promise<T>): Promise<T> {
    if (this.locks.has(key)) {
      return this.locks.get(key)!;
    }

    const promise = fn().finally(() => {
      this.locks.delete(key);
    });

    this.locks.set(key, promise);
    return promise;
  }
}
