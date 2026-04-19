import LegalEditor from "@/components/content/LegalEditor";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Legal Documents | Relove Admin",
  description: "Edit and publish Terms & Conditions and Privacy Policy",
};

export default function LegalAdminPage() {
  return <LegalEditor />;
}
