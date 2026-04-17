import { useToast } from "@/context/ToastContex";
import { MutationOptionType } from "@/lib/reactQuery";
import { authService, LoginWithPasswordPayload } from "@/service/authService";
import { sessionManager } from "@/service/sessionManager";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useRouter } from "next/navigation";

type UseLoginOption = MutationOptionType<
  typeof authService.loginWithPassword,
  LoginWithPasswordPayload
>;

export const useLogin = (options: UseLoginOption = {}) => {
  const router = useRouter();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: authService.loginWithPassword,

    onSuccess: (data) => {
      showToast({
        title: data.message,
        variant: "success",
      });
      sessionManager.setAccessToken(data.tokens.accessToken);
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
