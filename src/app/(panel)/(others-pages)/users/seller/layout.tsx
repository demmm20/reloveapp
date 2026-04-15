import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Seller | Relove Admin",
};

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
