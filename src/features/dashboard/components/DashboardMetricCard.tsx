import Badge, { BadgeColor } from "@/components/ui/badge/Badge";
import React from "react";

export interface DashboardMetricCardProps {
    icon: React.ReactNode;
    label: string;
    value: string | number;
    delta?: string | number;
    badgeIcon?: React.ReactNode;
    badgeColor?: BadgeColor
    badgeDescription?: string;
    topRight?: React.ReactNode;
}

export const DashboardMetricCard: React.FC<DashboardMetricCardProps> = ({
    icon,
    label,
    value,
    delta,
    badgeIcon,
    badgeColor = "success",
    badgeDescription = "Vs last week",
    topRight,
}) => {
    return (
        <div className="relative rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
            {icon && <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
                {icon}
            </div>}
            {topRight && <div className="w-full">{topRight}</div>}
            <div className="flex items-end justify-between mt-5">
                <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
                    <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">{value}</h4>
                </div>
                <div className="flex flex-col">
                    {delta !== undefined && (
                        <Badge color={badgeColor}>
                            {badgeIcon}
                            {delta}
                        </Badge>
                    )}
                    <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{badgeDescription}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
