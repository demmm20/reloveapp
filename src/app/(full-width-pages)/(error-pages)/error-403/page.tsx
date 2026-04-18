import GridShape from "@/components/common/GridShape";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "403 - Access Denied",
    description: "You do not have permission to access this page.",
};

export default function Error403() {
    return (
        <div className="relative flex flex-col items-center justify-center min-h-screen p-6 overflow-hidden z-1">
            <GridShape />
            <div className="mx-auto w-full max-w-[242px] text-center sm:max-w-[472px]">
                <p className="text-[120px] sm:text-[160px] font-extrabold leading-none text-brand-500/20 dark:text-brand-500/10 select-none">
                    403
                </p>

                <h1 className="mt-4 mb-4 font-bold text-gray-800 text-title-md dark:text-white/90 xl:text-title-2xl">
                    Access Denied
                </h1>

                <p className="mb-8 text-base text-gray-500 dark:text-gray-400 sm:text-lg">
                    You don&apos;t have permission to access this page.
                </p>

                <Link
                    href="/"
                    className="inline-flex items-center justify-center rounded-lg bg-brand-500 px-5 py-3.5 text-sm font-medium text-white hover:bg-brand-600"
                >
                    Back to Home Page
                </Link>
            </div>
            <p className="absolute text-sm text-center text-gray-400 -translate-x-1/2 bottom-6 left-1/2 dark:text-gray-500">
                &copy; {new Date().getFullYear()} - Relove
            </p>
        </div>
    );
}
