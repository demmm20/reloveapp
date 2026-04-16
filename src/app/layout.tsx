import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import "swiper/swiper-bundle.css";
import "simplebar-react/dist/simplebar.min.css";
import "flatpickr/dist/flatpickr.css";
import { SidebarProvider } from "@/context/SidebarContext";
import { ThemeProvider } from "@/context/ThemeContext";
import QueryProvider from "@/providers/QueryProvider";
import { ToastProvider } from "@/context/ToastContex";
import AuthProvider from "@/providers/AuthProvider";

export const metadata: Metadata = {
  title: {
    default: "Relove Admin",
    template: "%s | Relove Admin",
  },
  description: "Relove Admin Panel",
  icons: {
    icon: "/images/logo/logo-icon.svg",
  },
};

const outfit = Outfit({
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${outfit.className} dark:bg-gray-900`}>
        <QueryProvider>
          <AuthProvider>
            <ThemeProvider>
              <SidebarProvider>
                <ToastProvider>
                  {children}
                </ToastProvider>
              </SidebarProvider>
            </ThemeProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
