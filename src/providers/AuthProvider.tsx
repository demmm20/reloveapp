"use client"
import { AdminRole, isValidRole, ROLE_PERMISSIONS } from "@/config/roles";
import { useToast } from "@/context/ToastContex";
import { useGetMe } from "@/features/auth/hooks/useGetMe";
import { useInitAuth } from "@/features/auth/hooks/useInitAuth";
import { sessionManager } from "@/service/sessionManager";
import { getPermissionFromPath } from "@/utils/getPermissionFromPath";
import { isAxiosError } from "axios";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const AuthLoader = () => (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white dark:bg-gray-900">
        <div className="flex flex-col items-center gap-6">
            <div className="animate-pulse">
                <Image
                    src="/images/logo/logo.svg"
                    alt="Relove"
                    width={120}
                    height={40}
                    priority
                />
            </div>
            <div className="flex items-center gap-2">
                <span className="size-2 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.3s]" />
                <span className="size-2 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.15s]" />
                <span className="size-2 animate-bounce rounded-full bg-brand-500" />
            </div>
        </div>
    </div>
);

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const router = useRouter();
    const pathname = usePathname();
    const { showToast } = useToast();

    const {
        isSuccess: initSuccess,
        isLoading: initLoading,
        isError: initIsError,
        error: initError,
        data: initData
    } = useInitAuth();

    const {
        isLoading: meLoading,
        data: meData
    } = useGetMe({ enabled: initSuccess });

    useEffect(() => {
        if (initSuccess && initData) {
            sessionManager.setAccessToken(initData.accessToken);
        }
    }, [initSuccess, initData]);

    useEffect(() => {
        if (isAxiosError(initError)) {
            showToast({
                title: initError?.response?.data.message ?? "Internal Server Error",
                variant: "error",
            });
            router.replace('/signin');
        }
    }, [initError, initIsError, router, showToast]);

    useEffect(() => {
        if (!meData) return;
        if (pathname === "/error-403" || pathname === "/signin") return;

        const rawRole = meData.adminRole;

        const adminRole: AdminRole | null = isValidRole(rawRole) ? rawRole : null;

        if (!adminRole) {
            showToast({
                title: "You don't have permission to access this page",
                variant: "error",
            });
            router.replace("/error-403");
            return;
        }

        const perms = ROLE_PERMISSIONS[adminRole];
        const requiredPermission = getPermissionFromPath(pathname);

        if (!requiredPermission) return;

        const canAccess =
            perms.includes("*") || perms.includes(requiredPermission);

        if (!canAccess) {
            showToast({
                title: "You don't have permission to access this page",
                variant: "error",
            });
            router.replace("/error-403");
        }
    }, [meData, pathname, router, showToast]);

    if (initLoading || meLoading) return <AuthLoader />;

    return <>{children}</>;
};

export default AuthProvider;