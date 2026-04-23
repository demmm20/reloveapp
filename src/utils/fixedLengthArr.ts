/**
 * Internal recursive helper type used to construct a fixed-length tuple.
 *
 * @template T - Element type.
 * @template N - Target length.
 * @template R - Accumulator tuple used during recursion.
 *
 * @internal
 */
type _FixedLengthArr<
  T,
  N extends number,
  R extends unknown[],
> = R["length"] extends N ? R : _FixedLengthArr<T, N, [T, ...R]>;

/**
 * Creates a fixed-length array (tuple) type of length `N` with elements of type `T`.
 *
 * This utility type recursively builds a tuple by accumulating elements of type `T`
 * until the desired length `N` is reached.
 *
 * @template T - The type of each element in the array.
 * @template N - The desired length of the array.
 *
 * @remarks
 * - If `N` is a specific numeric literal (e.g., `12`), the result is a tuple with exactly `N` elements.
 * - If `N` is a general `number` type, the result falls back to a regular array (`T[]`).
 *
 * @example
 * ```ts
 * type TwelveNumbers = FixedLengthArr<number, 12>;
 * // Result: [number, number, ..., number] (12 items)
 *
 * type AnyLengthNumbers = FixedLengthArr<number, number>;
 * // Result: number[]
 * ```
 */
export type FixedLengthArr<T, N extends number> = N extends N
  ? number extends N
    ? T[]
    : _FixedLengthArr<T, N, []>
  : never;
