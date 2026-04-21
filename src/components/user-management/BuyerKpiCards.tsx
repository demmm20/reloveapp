// src/components/user-management/BuyerKpiCards.tsx


import type { BuyerKpi } from "@/types/buyer";
interface BuyerKpiCardsProps {
  kpis: BuyerKpi;
}

interface KpiCardProps {
  label: string;
  value: string;
  subtitle: string;
  trend?: number | null;
  trendInverse?: boolean; // true = turun itu bagus (ex: refund rate)
}

const KpiCard = ({
  label,
  value,
  subtitle,
  trend,
  trendInverse,
}: KpiCardProps) => {
  const showTrend = trend !== undefined && trend !== null;
  const isNeutral = showTrend && trend === 0;
  const isPositive = showTrend && !isNeutral && (trendInverse ? trend! < 0 : trend! > 0);
  const trendColor = !showTrend
    ? ""
    : isNeutral
      ? "text-gray-500 dark:text-gray-400"
      : isPositive
        ? "text-success-600 dark:text-success-500"
        : "text-error-600 dark:text-error-500";
  const trendLabel = showTrend
    ? `${trend! > 0 ? "+" : ""}${trend!.toFixed(1)}%`
    : null;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <div className="mt-3 flex items-end justify-between">
        <h4 className="text-2xl font-bold text-gray-800 dark:text-white/90">
          {value}
        </h4>
        {showTrend && (
          <div className="flex flex-col items-end gap-0.5">
            <span className={`text-sm font-medium ${trendColor}`}>
              {trendLabel}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              Vs last month
            </span>
          </div>
        )}
        {!showTrend && (
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

// Skeleton saat loading
export const BuyerKpiCardsSkeleton = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 md:gap-6">
    {Array.from({ length: 4 }).map((_, i) => (
      <div
        key={i}
        className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6 animate-pulse"
      >
        <div className="h-4 w-28 rounded bg-gray-100 dark:bg-gray-800" />
        <div className="mt-3 h-8 w-20 rounded bg-gray-100 dark:bg-gray-800" />
      </div>
    ))}
  </div>
);

export const BuyerKpiCards = ({ kpis }: BuyerKpiCardsProps) => {
  const repeatRate = (kpis.repeatPurchaseRate * 100).toFixed(1);
  const refundRate = (kpis.refundRate * 100).toFixed(1);

  const cards: KpiCardProps[] = [
    {
      label: "Total Buyer",
      value: kpis.totalBuyers.toLocaleString("id-ID"),
      subtitle: "All time",
      trend: kpis.trends?.totalBuyers,
    },
    {
      label: "Transacting Buyer",
      value: kpis.transactingBuyers.toLocaleString("id-ID"),
      subtitle: "Min. 1 order",
      trend: kpis.trends?.transactingBuyers,
    },
    {
      label: "Repeat Purchase Rate",
      value: `${repeatRate}%`,
      subtitle: "Beli lebih dari 1x",
      trend: kpis.trends?.repeatPurchaseRate,
    },
    {
      label: "Refund Rate",
      value: `${refundRate}%`,
      subtitle: "Dari total order",
      trend: kpis.trends?.refundRate,
      trendInverse: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 md:gap-6">
      {cards.map((card) => (
        <KpiCard key={card.label} {...card} />
      ))}
    </div>
  );
};
