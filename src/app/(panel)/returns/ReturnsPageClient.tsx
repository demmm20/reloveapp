"use client";

import ReturnQueuePanel from "@/features/returns/components/ReturnQueuePanel";

export default function ReturnsPageClient() {
  return (
    <div className="space-y-8">
      <ReturnQueuePanel title="Return Queue" showRefresh />

      <div className="border-t border-gray-200 pt-8 dark:border-white/[0.05]">
        <ReturnQueuePanel
          title="All Returns"
          defaultQuery={{ allStatuses: true }}
        />
      </div>
    </div>
  );
}

