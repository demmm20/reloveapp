import { useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import { BrandListPane } from "../../components/brands/BrandListPane";
import BrandDetailPane from "../../components/brands/BrandDetailPane";
import CategoryPane from "../../components/brands/CategoryPane"; // or ../../components/categories/CategoryPane if you moved it
import BrandRequestsPane from "../../components/brands/BrandRequestPane";
import CategoryRequestsPane from "../../components/brands/CategoryRequestPane";
import useToast from "../../hooks/useToast";
import ToastViewport from "../../components/common/ToastViewport";

export default function BrandCategoryPage() {
  const { toasts, remove, error, info } = useToast();
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );
  const [refreshKey, setRefreshKey] = useState(0);

  const bumpRefresh = () => setRefreshKey((k) => k + 1);

  return (
    <>
      <PageMeta
        title="Brands & Categories | Admin"
        description="Manage brands and their supported categories."
      />
      <PageBreadcrumb pageTitle="Brands & Categories" />

      <div className="space-y-6">
        {/* ===== MANAGE BRANDS ===== */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6 ">
          <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-7">
            Manage Brands
          </h3>

          <div className="grid grid-cols-1 gap-4 lg:gap-6 xl:grid-cols-3">
            {/* LEFT: Brands list + requests */}
            <div className="flex min-h-[78vh] flex-col gap-4 xl:col-span-1">
              <BrandListPane
                selectedId={selectedBrandId ?? undefined}
                onSelect={setSelectedBrandId}
                onError={error}
                refreshKey={refreshKey}
              />

              <BrandRequestsPane
                onError={error}
                onInfo={info}
                onAnyChange={bumpRefresh}
              />
            </div>

            {/* RIGHT: Brand details */}
            <div className="min-h-[78vh] xl:col-span-2">
              <BrandDetailPane
                brandId={selectedBrandId}
                onError={error}
                onInfo={info}
                onDeleted={() => {
                  setSelectedBrandId(null);
                  bumpRefresh();
                }}
                onUpdated={bumpRefresh}
              />
            </div>
          </div>
        </div>

        {/* ===== MANAGE CATEGORIES ===== */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-7">
            Manage Categories
          </h3>

          <div className="grid grid-cols-1 gap-4 lg:gap-6 xl:grid-cols-3">
            <div className="min-h-[60vh] xl:col-span-2">
              <CategoryPane
                selectedId={selectedCategoryId ?? undefined}
                onSelect={setSelectedCategoryId}
                onError={error}
                refreshKey={refreshKey}
              />
            </div>
            <div className="min-h-[60vh] xl:col-span-1">
              <CategoryRequestsPane
                onError={error}
                onInfo={info}
                onAnyChange={bumpRefresh}
              />
            </div>
          </div>
        </div>
      </div>

      <ToastViewport items={toasts} onClose={remove} />
    </>
  );
}
