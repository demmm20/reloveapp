import { QueryOptionType } from "@/lib/reactQuery";
import { authService, GetMeResponse } from "@/service/authService";
import { useQuery, UseQueryResult } from "@tanstack/react-query";

type UseGetMeOption = QueryOptionType<typeof authService.getMe, GetMeResponse>;

export const getMeQueryKey = () => ["me"];

export const useGetMe = (queryConfig: UseGetMeOption = {}): UseQueryResult<GetMeResponse> => {
  return useQuery({
    queryKey: getMeQueryKey(),
    queryFn: authService.getMe,
    ...queryConfig,
  });
};
