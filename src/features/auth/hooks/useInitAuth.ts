import { QueryOptionType } from "@/lib/reactQuery";
import { authService, RefreshTokenResponse } from "@/service/authService";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

type UseInitAuthOption = QueryOptionType<
  typeof authService.refreshToken,
  RefreshTokenResponse
>;

export const getInitAuthQueryKey = () => ["init-auth"];

export const useInitAuth = (queryConfig: UseInitAuthOption = {}): UseQueryResult<RefreshTokenResponse> => {
  return useQuery({
    queryKey: getInitAuthQueryKey(),
    queryFn: authService.refreshToken,
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    ...queryConfig,
  });
};
