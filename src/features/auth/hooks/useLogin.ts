import { useToast } from "@/context/ToastContex";
import { MutationOptionType } from "@/lib/reactQuery";
import { authService, LoginWithPasswordPayload } from "@/service/authService";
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
      router.replace("/");
    },

    onError: (error) => {
      if (isAxiosError(error)) {
        showToast({
          title: error.response?.data.message,
          variant: "error",
        });
      }
    },

    ...options,
  });
};
