"use client"
import { AdminRole, ROLE_PERMISSIONS } from "@/config/roles";
import { useGetMe } from "@/features/auth/hooks/useGetMe";
import { useInitAuth } from "@/features/auth/hooks/useInitAuth";
import { sessionManager } from "@/service/sessionManager";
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
    const pathname = usePathname()


    const {
        isSuccess: initSuccess,
        isLoading: initLoading,
        isError: initIsError,
        error: initError,
        data: initData
    } = useInitAuth()

    const {
        isLoading: meLoading,
        data: meData
    } = useGetMe({
        enabled: initSuccess,
    })

    useEffect(() => {
        if (initSuccess && initData) {
            sessionManager.setAccessToken(initData.accessToken)
        }
    }, [initSuccess, initData])


    useEffect(() => {
        if (isAxiosError(initError) || initIsError) {
            router.replace('/signin')
        }
    }, [initError, router, initIsError])

    //Role access control
    useEffect(() => {
        if (meData) {
            const adminRole = meData.adminRole as AdminRole
            const perms = ROLE_PERMISSIONS[adminRole] as readonly string[];
            const canAccess =
                perms.includes("*") ||
                perms.some((p) => pathname === p || pathname.startsWith(p + "/"));

            if (!canAccess) {
                router.replace("/error-403")
            }
        }
    }, [meData, pathname, router])

    if (initLoading || meLoading) return <AuthLoader />

    return (
        <>
            {children}
        </>
    )
}
export default AuthProvider;