"use client";

import { useParams, useRouter } from "next/navigation";
import Button from "@/components/ui/button/Button";
import { useReturnDetail } from "@/features/returns/hooks/useReturns";
import {
  AdminReviewSection,
  ClaimSection,
  EvidenceHistorySection,
  ItemsSection,
  PartiesSection,
  RefundSection,
  ReturnHeader,
  ShippingSection,
  TimelineSection,
} from "@/features/returns/components/DetailSections";
import ActionBar from "@/features/returns/components/ActionBar";

export default function ReturnDetailPageClient() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();

  const { data, isLoading, error } = useReturnDetail(id);

  return (
    <div>
      <div className="mb-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/returns")}
        >
          ← Back to queue
        </Button>
      </div>

      {isLoading && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500 dark:border-white/[0.05] dark:bg-white/[0.03]">
          Loading return…
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-error-200 bg-error-50 p-6 text-center text-sm text-error-600 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400">
          Failed to load return.
        </div>
      )}

      {data && (
        <>
          <ReturnHeader data={data} />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              <PartiesSection data={data} />
              <ClaimSection data={data} />
              <ItemsSection data={data} />
              <ShippingSection data={data} />
              <EvidenceHistorySection entries={data.evidenceHistory} />
              <TimelineSection entries={data.timeline} />
            </div>
            <div className="space-y-5">
              <ActionBar data={data} />
              <RefundSection data={data} />
              <AdminReviewSection data={data} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
