"use client";

import { useMemo } from "react";

type Option<T extends string> = {
    label: string;
    value: T;
};

type Props<T extends string> = {
    value: T;
    onChange: (val: T) => void;
    options: Option<T>[];
    className?: string;
};

export function ChartTabs<T extends string>({
    value,
    onChange,
    options,
    className = "",
}: Props<T>) {
    const getButtonClass = (optionValue: T) =>
        value === optionValue
            ? "shadow-theme-xs text-gray-900 dark:text-white bg-white dark:bg-gray-800"
            : "text-gray-500 dark:text-gray-400";

    const renderedOptions = useMemo(() => options, [options]);

    return (
        <div
            className={`flex items-center gap-0.5 rounded-lg bg-gray-100 p-0.5 dark:bg-gray-900 ${className}`}
        >
            {renderedOptions.map((opt) => (
                <button
                    key={opt.value}
                    onClick={() => onChange(opt.value)}
                    className={`px-3 py-2 font-medium w-full rounded-md text-theme-sm hover:text-gray-900 dark:hover:text-white ${getButtonClass(
                        opt.value
                    )}`}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    );
}