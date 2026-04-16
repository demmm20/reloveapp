"use client"
import { useGetMe } from "@/features/auth/hooks/useGetMe";
import { useInitAuth } from "@/features/auth/hooks/useInitAuth";
import { sessionManager } from "@/service/sessionManager";
import Image from "next/image";
import { useRouter } from "next/navigation";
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
    const { isSuccess, isLoading, isError, data } = useInitAuth()

    useGetMe({
        enabled: isSuccess
    })

    useEffect(() => {
        if (isSuccess && data) {
            sessionManager.setAccessToken(data.accessToken)
            sessionManager.setDeviceId(data.deviceId)
        }
    }, [isSuccess, data])

    useEffect(() => {
        if (isError) {
            router.replace("/signin")
        }
    }, [isError, router])

    if (isLoading) return <AuthLoader />

    return (
        <>
            {children}
        </>
    )
}
export default AuthProvider;