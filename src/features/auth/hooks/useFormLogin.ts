import { useState } from "react";
import { useController, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SignInFormValues, signInSchema } from "../schemas/signInSchema";

export const useFormLogin = () => {
  const [showPassword, setShowPassword] = useState(false);

  const formLogin = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    mode: "onChange",
    defaultValues: {
      rememberMe: false,
    },
  });

  const controller = useController({
    name: "rememberMe",
    control: formLogin.control,
  });

  return {
    ...formLogin,
    ...controller,
    showPassword,
    setShowPassword,
  };
};
