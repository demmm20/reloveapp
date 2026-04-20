import FaqAdminTable from "@/components/content/FaqAdminTable";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ Management | Relove Admin",
  description: "Create, edit, reorder, and delete FAQ entries",
};

export default function FaqAdminPage() {
  return <FaqAdminTable />;
}
