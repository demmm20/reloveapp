export default function CategoriesLoading() {
  return (
    <div className="flex h-full flex-col gap-5 lg:flex-row lg:overflow-hidden">
      {/* Left panel — Tree */}
      <div className="w-full flex-shrink-0 rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] lg:w-64">
        <div className="border-b border-gray-100 px-4 py-4 dark:border-gray-800">
          <div className="h-5 w-28 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
        </div>
        <div className="p-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="mb-2 flex items-center gap-2"
              style={{ paddingLeft: i * 8 }}
            >
              <div className="h-4 w-4 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-4 flex-1 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
            </div>
          ))}
        </div>
      </div>

      {/* Center panel — Detail */}
      <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="mx-auto mb-3 h-10 w-10 animate-pulse rounded-full bg-gray-200 dark:bg-gray-800" />
            <div className="h-4 w-32 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
          </div>
        </div>
      </div>

      {/* Right panel — Form */}
      <div className="w-full flex-shrink-0 rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] lg:w-72">
        <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
          <div className="h-5 w-36 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
        </div>
        <div className="space-y-4 p-5">
          <div className="h-16 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
          <div className="h-16 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
          <div className="h-16 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
          <div className="h-24 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
        </div>
      </div>
    </div>
  );
}