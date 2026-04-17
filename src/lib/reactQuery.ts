import {
  InfiniteData,
  QueryClient,
  QueryKey,
  UseInfiniteQueryOptions,
  UseMutationOptions,
  UseQueryOptions,
} from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
});

/**
 * Generic type for any async function returning a Promise.
 * Used as a base for inferring return types in query/mutation helpers.
 *
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AsyncFn<Args extends any[] = any[], Return = any> = (
  ...args: Args
) => Promise<Return>;

/**
 * Infers the resolved return type of an async function.
 *
 * Example:
 *   type Result = ApiFnReturnType<typeof fetchProduct>;
 *
 * @template FnType - The async function type
 */
export type ApiFnReturnType<FnType extends AsyncFn> = Awaited<
  ReturnType<FnType>
>;

/**
 * Generates mutation options type for useMutation, based on an async function and payload type.
 *
 * Example:
 *   useMutation(mutateFn, mutationOptions: MutationOptionType<typeof mutateFn, PayloadType>)
 *
 * @template FnType - The async mutation function type
 * @template PayloadType - The payload type for mutation
 */
export type MutationOptionType<
  FnType extends AsyncFn,
  PayloadType,
  ContextType = unknown,
> = UseMutationOptions<
  ApiFnReturnType<FnType>,
  Error,
  PayloadType,
  ContextType
>;

/**
 * Generates query options type for useQuery, omitting queryKey and queryFn.
 *
 * Example:
 *   useQuery({ queryKey, queryFn, ...options: QueryOptionType<typeof fetchFn, MyDataType> })
 *
 * @template FnType - The async query function type
 * @template TData - The final data type returned to the UI (after select, etc)
 */
export type QueryOptionType<
  FnType extends AsyncFn,
  TData = ApiFnReturnType<FnType>,
> = Omit<
  UseQueryOptions<ApiFnReturnType<FnType>, Error, TData>,
  "queryKey" | "queryFn"
>;
/**
 * Generates infinite query options type for useInfiniteQuery, omitting queryKey and queryFn.
 *
 * Example:
 *   useInfiniteQuery({ queryKey, queryFn, ...options: QueryInfiniteOptionType<typeof fetchFn, PageParam, MyDataType> })
 *
 * @template FnType - The async query function type
 * @template PageParam - The type for page parameter (default: unknown)
 * @template TData - The final data type returned to the UI (default: InfiniteData<ApiFnReturnType<FnType>>)
 */
export type QueryInfiniteOptionType<
  FnType extends AsyncFn,
  PageParam = unknown,
  TData = InfiniteData<ApiFnReturnType<FnType>>,
> = Partial<
  Omit<
    UseInfiniteQueryOptions<
      ApiFnReturnType<FnType>,
      Error,
      TData,
      QueryKey,
      PageParam
    >,
    "queryKey" | "queryFn"
  >
>;
