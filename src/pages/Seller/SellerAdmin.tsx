// =============================================
// /src/pages/admin/SellerRegistrationPage.tsx
// =============================================
import { useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import useToast from "../../hooks/useToast";
import ToastViewport from "../../components/common/ToastViewport";

import RegistrationListPane from "../../components/seller/RegistrationListPane";
import RegistrationDetailPane from "../../components/seller/RegistrationDetailPane";
import SellersCard from "../../components/seller/SellersCard";
export default function SellerRegistrationPage() {
  const { toasts, remove, error, info } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <>
      <PageMeta
        title="Seller Onboarding | Admin"
        description="Review, approve, or reject seller registrations."
      />
      <PageBreadcrumb pageTitle="Seller Onboarding" />

      {/* Outer wrapper card (TailAdmin style) */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-7">
            Review Registrations
          </h3>

          {/* Content grid: left = list, right = detail */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-6">
            {/* LEFT: Registrations list */}
            <div className="xl:col-span-1 min-h-[78vh]">
              <RegistrationListPane
                selectedId={selectedId ?? undefined}
                onSelect={setSelectedId}
                onError={error}
                refreshKey={refreshKey}
              />
            </div>

            {/* RIGHT: Detail */}
            <div className="xl:col-span-2 min-h-[78vh]">
              <RegistrationDetailPane
                id={selectedId}
                onError={error}
                onInfo={(t, d) => {
                  // show toast and refresh the left list after approve/reject/note updates
                  info(t, d);
                  setRefreshKey((k) => k + 1);
                }}
              />
            </div>
          </div>
        </div>
        <div className="mt-6">
          <SellersCard />
        </div>
      </div>

      {/* TailAdmin toasts */}
      <ToastViewport items={toasts} onClose={remove} />
    </>
  );
}
