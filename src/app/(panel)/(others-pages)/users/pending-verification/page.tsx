// NEW: metadata page untuk Pending Seller Verifications
import type { Metadata } from "next";
import PendingVerificationsContent from "./PendingVerificationsContent";

export const metadata: Metadata = {
  title: "Pending Seller Verifications | Relove Admin",
};

export default function PendingVerificationsPage() {
  return <PendingVerificationsContent />;
}
