import { QueryOptionType } from "@/lib/reactQuery";
import { authService, RefreshTokenResponse } from "@/service/authService";
import { useQuery } from "@tanstack/react-query";

type UseInitAuthOption = QueryOptionType<
  typeof authService.refreshToken,
  RefreshTokenResponse
>;

export const getUseGetInitAuth = () => ["init-auth"];

export const useInitAuth = (queryConfig: UseInitAuthOption = {}) => {
  return useQuery({
    queryKey: getUseGetInitAuth(),
    queryFn: authService.refreshToken,
    ...queryConfig,
  });
};
