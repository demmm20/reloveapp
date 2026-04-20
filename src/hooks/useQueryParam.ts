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

export const useQueryParam = <T extends string>(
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

      router.push(`?${params.toString()}`, { scroll: false });
    },
    [key, defaultValue, parser, searchParams, router],
  );

  return [value, setValue] as const;
};
