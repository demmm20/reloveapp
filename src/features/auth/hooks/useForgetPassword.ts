import { useToast } from "@/context/ToastContex";
import { MutationOptionType } from "@/lib/reactQuery";
import { authService, ForgetPasswordPayload } from "@/service/authService";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";

type UseForgetPasswordOption = MutationOptionType<
  typeof authService.forgetPassword,
  ForgetPasswordPayload
>;

export const useForgetPassword = (options: UseForgetPasswordOption = {}) => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: authService.forgetPassword,

    onSuccess: (data) => {
      showToast({
        title: "", //TODO:
        variant: "success",
      });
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
