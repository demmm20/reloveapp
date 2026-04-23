export default function BrandsLoading() {
  return (
    <div className="flex h-full gap-6">
      {/* Table skeleton */}
      <div className="flex-1">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          {/* Header */}
          <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
            <div className="h-7 w-20 animate-pulse rounded-md bg-gray-200 dark:bg-gray-800" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-gray-200 sm:w-[240px] dark:bg-gray-800" />
          </div>

          {/* Table rows */}
          <div className="p-6">
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4"
                  style={{ opacity: 1 - i * 0.1 }}
                >
                  <div className="h-4 w-4 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
                  <div className="h-4 w-28 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="h-4 w-16 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="h-6 w-24 animate-pulse rounded-full bg-gray-200 dark:bg-gray-800" />
                  <div className="ml-auto h-4 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Form skeleton (desktop only) */}
      <div className="hidden xl:block xl:w-72">
        <div className="sticky top-6 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="mb-5 h-6 w-32 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
          <div className="space-y-4">
            <div className="h-16 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
            <div className="h-16 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
            <div className="h-16 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
            <div className="h-32 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
          </div>
        </div>
      </div>
    </div>
  );
}