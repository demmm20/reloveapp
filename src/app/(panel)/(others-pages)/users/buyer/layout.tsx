import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Buyer | Relove Admin",
};

export default function BuyerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
