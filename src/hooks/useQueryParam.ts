import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

type Parser<T> = {
  parse: (val: string) => T;
  serialize?: (val: T) => string;
};

type UseQueryParamOptions<T> = {
  defaultValue: T;
  parser?: Parser<T>;
};

/**
 * useQueryParam is a custom React hook for reading and updating a specific query parameter in the URL.
 *
 * This hook is useful for keeping UI state (such as tabs, filters, or pagination) in sync with the URL,
 * enabling deep linking, browser navigation, and shareable URLs.
 *
 * @template T - The type of the query parameter value.
 *
 * @param {string} key - The name of the query parameter to manage.
 * @param {Object} options - Options for the hook.
 * @param {T} options.defaultValue - The default value to use if the query parameter is not present.
 * @param {Object} [options.parser] - Optional parser for custom serialization/deserialization.
 *   Must be a stable reference (module-level constant, or memoized with useRef/useMemo).
 *   Passing an inline object will invalidate the internal useMemo on every render and cause extra re-renders.
 * @param {(val: string) => T} options.parser.parse - Function to parse the string value from the URL.
 * @param {(val: T) => string} [options.parser.serialize] - Function to serialize the value to a string for the URL.
 *
 * @returns {[T, (val: T) => void]} - Returns a tuple: [currentValue, setValue].
 *
 * @example
 * // Basic usage for a string param:
 * const [tab, setTab] = useQueryParam("tab", { defaultValue: "overview" });
 *
 * // Usage with a custom parser for a number param:
 * const [page, setPage] = useQueryParam<number>("page", {
 *   defaultValue: 1,
 *   parser: {
 *     parse: (val) => Number(val),
 *     serialize: (val) => String(val),
 *   },
 * });
 */
export const useQueryParam = <T>(
  key: string,
  options: UseQueryParamOptions<T>,
) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { defaultValue, parser } = options;

  const value = useMemo<T>(() => {
    const raw = searchParams.get(key);
    if (!raw) return defaultValue;
    return parser?.parse(raw) ?? (raw as T);
  }, [searchParams, key, defaultValue, parser]);

  const setValue = useCallback(
    (val: T) => {
      const params = new URLSearchParams(searchParams.toString());
      const serialized = parser?.serialize?.(val) ?? String(val);

      if (serialized === String(defaultValue)) {
        params.delete(key);
      } else {
        params.set(key, serialized);
      }

      router.replace(`?${params.toString()}`, { scroll: false });
    },
    [key, defaultValue, parser, searchParams, router],
  );

  return [value, setValue] as const;
};
