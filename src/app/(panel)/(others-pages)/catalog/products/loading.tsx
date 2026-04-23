export default function ProductsLoading() {
  return (
    <div className="flex h-full flex-col">
      {/* Header skeleton */}
      <div className="flex flex-col gap-4 border-b border-gray-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800">
        <div className="h-7 w-32 animate-pulse rounded-md bg-gray-200 dark:bg-gray-800" />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="h-10 w-full animate-pulse rounded-lg bg-gray-200 sm:w-[200px] dark:bg-gray-800" />
          <div className="h-10 w-full animate-pulse rounded-lg bg-gray-200 sm:w-[140px] dark:bg-gray-800" />
          <div className="h-10 w-full animate-pulse rounded-lg bg-gray-200 sm:w-[160px] dark:bg-gray-800" />
        </div>
      </div>

      {/* Table skeleton */}
      <div className="flex-1 p-6">
        <div className="space-y-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-4"
              style={{ opacity: 1 - i * 0.1 }}
            >
              <div className="h-4 w-4 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-800" />
                <div>
                  <div className="mb-1 h-4 w-32 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
                  <div className="h-3 w-24 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
                </div>
              </div>
              <div className="ml-auto h-4 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}