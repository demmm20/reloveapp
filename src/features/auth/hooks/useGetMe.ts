import { QueryOptionType } from "@/lib/reactQuery";
import { authService, GetMeResponse } from "@/service/authService";
import { useQuery } from "@tanstack/react-query";

type UseGetMeOption = QueryOptionType<typeof authService.getMe, GetMeResponse>;

export const getUseMeQueryKey = () => ["me"];

export const useGetMe = (queryConfig: UseGetMeOption = {}) => {
  return useQuery({
    queryKey: getUseMeQueryKey(),
    queryFn: authService.getMe,
    ...queryConfig,
  });
};
