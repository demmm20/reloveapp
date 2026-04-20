import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import { Metadata } from "next";


export const metadata: Metadata = {
  title: "reset password",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
