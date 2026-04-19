import { useToast } from "@/context/ToastContex";
import { getMeQueryKey } from "@/features/auth/hooks/useGetMe";
import { getInitAuthQueryKey } from "@/features/auth/hooks/useInitAuth";
import { MutationOptionType } from "@/lib/reactQuery";
import { authService, LoginWithPasswordPayload } from "@/service/authService";
import { sessionManager } from "@/service/sessionManager";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";

type UseLoginOption = MutationOptionType<
  typeof authService.loginWithPassword,
  LoginWithPasswordPayload
>;

export const useLogin = (options: UseLoginOption = {}) => {
  const router = useRouter();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.loginWithPassword,

    onSuccess: (data) => {
      sessionManager.setAccessToken(data.tokens.accessToken);
      // Remove stale auth cache — login issues a fresh token so both must refetch
      queryClient.removeQueries({ queryKey: getInitAuthQueryKey() });
      queryClient.removeQueries({ queryKey: getMeQueryKey() });
      showToast({
        title: data.message,
        variant: "success",
      });
      router.replace("/");
    },

    onError: (error) => {
      if (isAxiosError(error)) {
        showToast({
          title: error.response?.data.message ?? "Internal Server Error",
          variant: "error",
        });
      }
    },
    ...options,
  });
};
