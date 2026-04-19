import { Metadata } from "next";
import BannersContent from "@/components/content/banners/BannersContent";

export const metadata: Metadata = {
  title: "Banners | Relove Admin",
  description: "Manage hero and promotional banners",
};

export default function BannersPage() {
  return <BannersContent />;
}
