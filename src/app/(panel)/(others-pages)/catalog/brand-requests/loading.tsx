export default function BrandRequestsLoading() {
  return (
    <div className="flex flex-col gap-4">
      {/* Stats skeleton */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-[68px] animate-pulse rounded-xl border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-800/40"
          />
        ))}
      </div>

      {/* Table skeleton */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
          <div className="h-7 w-40 animate-pulse rounded-md bg-gray-200 dark:bg-gray-800" />
          <div className="flex gap-3">
            <div className="h-10 w-[220px] animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
            <div className="h-10 w-32 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
          </div>
        </div>
        <div className="space-y-3 p-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4"
              style={{ opacity: 1 - i * 0.1 }}
            >
              <div className="h-4 w-40 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-4 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-4 w-12 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-gray-200 dark:bg-gray-800" />
              <div className="ml-auto h-4 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
