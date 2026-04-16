import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  RequestResetPasswordFormData,
  requestResetPasswordSchema,
} from "../schemas/requestResetPasswordSchema";

export const useFormForgetPassword = () => {
  const form = useForm<RequestResetPasswordFormData>({
    resolver: zodResolver(requestResetPasswordSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
    },
  });

  return {
    ...form,
  };
};
