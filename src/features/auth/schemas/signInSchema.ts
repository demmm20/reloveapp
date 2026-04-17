import { z } from "zod";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\+?[0-9]{7,15}$/;

const normalizePhone = (val: string) => {
  let phone = val.replace(/\D/g, "");

  if (phone.startsWith("0")) {
    phone = "62" + phone.slice(1);
  }

  if (!phone.startsWith("62")) {
    phone = "62" + phone;
  }

  return "+" + phone;
};

export const signInSchema = z.object({
  identifier: z
    .string()
    .min(1, "Email or phone number is required")
    .transform((val) => val.trim())
    .transform((val) => {
      if (emailRegex.test(val)) return val.toLowerCase();
      return normalizePhone(val);
    })
    .refine(
      (val) => emailRegex.test(val) || phoneRegex.test(val),
      "Enter a valid email address or phone number",
    ),

  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean(),
});
export type SignInFormValues = z.infer<typeof signInSchema>;
