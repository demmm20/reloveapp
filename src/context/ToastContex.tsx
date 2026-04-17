"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Notification from "../components/ui/notification/Notification";
import { setToast } from "@/utils/toast";

export type ToastPosition =
    | "top-right"
    | "top-left"
    | "bottom-right"
    | "bottom-left";

export type ToastOptionType = {
    id: number;
    variant: "success" | "info" | "warning" | "error";
    title: string;
    description?: string;
    position?: ToastPosition;
};

export type CreateToast = Omit<ToastOptionType, "id">;

type ToastContextType = {
    showToast: (toast: CreateToast) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast must be used within ToastProvider");
    return ctx;
};

export const ToastProvider = ({
    children,
    position: defaultPosition = "top-right",
}: {
    children: React.ReactNode;
    position?: ToastPosition;
}) => {
    const [toasts, setToasts] = useState<ToastOptionType[]>([]);

    const showToast = useCallback((toast: CreateToast) => {
        const id = Date.now();

        setToasts((prev) => [
            ...prev,
            {
                ...toast,
                id,
                position: toast.position || defaultPosition,
            },
        ]);

        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3000);
    }, [defaultPosition]);

    useEffect(() => {
        setToast(showToast);
    }, [showToast]);

    const positionClasses: Record<ToastPosition, string> = {
        "top-right": "top-5 right-5",
        "top-left": "top-5 left-5",
        "bottom-right": "bottom-5 right-5",
        "bottom-left": "bottom-5 left-5",
    };

    const groupedToasts: Record<ToastPosition, ToastOptionType[]> = {
        "top-right": [],
        "top-left": [],
        "bottom-right": [],
        "bottom-left": [],
    };

    toasts.forEach((toast) => {
        groupedToasts[toast.position ?? "top-right"].push(toast);
    });

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}

            {Object.entries(groupedToasts).map(([pos, list]) =>
                list.length > 0 ? (
                    <div
                        key={pos}
                        className={`fixed flex flex-col gap-2 z-99999 ${positionClasses[pos as ToastPosition]
                            }`}
                    >
                        {list.map((t) => (
                            <Notification
                                key={t.id}
                                variant={t.variant}
                                title={t.title}
                                description={t.description}
                            />
                        ))}
                    </div>
                ) : null
            )}
        </ToastContext.Provider>
    );
};