"use client";

import { useEffect } from "react";
import { devConsole } from "@/utils/devConsole";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function BrandRequestsError({ error, reset }: ErrorProps) {
  useEffect(() => {
    devConsole.error("[BrandRequests Error]", error);
  }, [error]);

  return (
    <div className="flex h-full flex-col items-center justify-center p-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-error-50 dark:bg-error-500/10">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          className="text-error-500"
        >
          <path
            d="M12 8v4m0 4h.01M4.929 4.929C7.757 2.1 12.243 2.1 15.07 4.929c2.829 2.828 2.829 7.314 0 10.142-2.827 2.829-7.313 2.829-10.141 0-2.829-2.828-2.829-7.314 0-10.142z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
        Gagal Memuat Brand Requests
      </h2>
      <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
        Terjadi kesalahan saat mengambil data brand request. Silakan coba lagi.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
      >
        Coba Lagi
      </button>
    </div>
  );
}
