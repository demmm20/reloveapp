"use client";

import { CalenderIcon } from "@/icons";
import flatpickr from "flatpickr";
import { useEffect, useRef } from "react";

export type DateRange = [Date | null, Date | null];

export type Props = {
    value?: DateRange;
    onChange?: (dates: DateRange) => void;
    placeholder?: string;
    defaultDate?: DateRange;
};

export const DateRangePicker = ({
    value,
    onChange,
    placeholder = "Select date range",
    defaultDate,
}: Props) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const fpRef = useRef<flatpickr.Instance | null>(null);

    useEffect(() => {
        if (!inputRef.current) return;

        fpRef.current = flatpickr(inputRef.current, {
            mode: "range",
            dateFormat: "M d",
            defaultDate: (value ?? defaultDate)?.filter(Boolean) as Date[] | undefined,
            onChange: (selectedDates) => {
                onChange?.([
                    selectedDates[0] ?? null,
                    selectedDates[1] ?? null,
                ]);
            },
        });

        return () => {
            fpRef.current?.destroy();
            fpRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (!fpRef.current || !value) return;
        const dates = value.filter(Boolean) as Date[];
        if (dates.length === 0) return;
        fpRef.current.setDate(dates, false);
    }, [value]);

    return (
        <div className="relative inline-flex items-center">
            <CalenderIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none z-10" />
            <input
                ref={inputRef}
                placeholder={placeholder}
                readOnly
                className="h-10 w-40 pl-10 pr-3 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 cursor-pointer"
            />
        </div>
    );
};