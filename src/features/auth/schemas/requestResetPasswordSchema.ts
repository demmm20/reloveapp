import { z } from "zod";

export const requestResetPasswordSchema = z.object({
  email: z.string().email("Format email tidak valid"),
});

export type RequestResetPasswordFormData = z.infer<
  typeof requestResetPasswordSchema
>;
