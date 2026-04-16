/**
 * AsyncLock
 *
 * A simple utility to ensure that async operations run one at a time (serially),
 * preventing race conditions when multiple callers trigger the same async task simultaneously.
 *
 * How it works:
 * - Internally maintains a promise chain (`this.promise`).
 * - Each call to `runExclusive` queues the given async function (`fn`) to run
 *   only after the previous queued task has settled (resolved or rejected).
 * - The chain always advances regardless of success or failure,
 *   so a failed task never blocks subsequent tasks.
 *
 * Use case:
 * - Preventing multiple simultaneous token refresh calls when concurrent
 *   API requests all receive a 401 response at the same time.
 *   Only the first call actually refreshes; the rest wait and reuse the result.
 *
 * Example:
 *   const lock = new AsyncLock();
 *   lock.runExclusive(() => refreshAccessToken());
 *   lock.runExclusive(() => refreshAccessToken()); // waits for the first one to finish
 */
export class AsyncLock {
  private promise: Promise<void> = Promise.resolve();

  runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    const run = async () => fn();
    const result = this.promise.then(run, run);
    this.promise = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }
}
