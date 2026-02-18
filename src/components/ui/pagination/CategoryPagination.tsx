import Button from "../button/Button";

export type CategoryPaginationProps = {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
};

export default function CategoryPagination({
  page,
  totalPages,
  onPrev,
  onNext,
}: CategoryPaginationProps) {
  return (
    <div className="pt-3 border-t border-slate-200 dark:border-gray-800 flex items-center justify-between text-sm">
      <div className="text-slate-600 dark:text-slate-300">
        Page {page} / {totalPages}
      </div>
      <div className="flex gap-2">
        <Button disabled={page <= 1} onClick={onPrev}>
          ← Prev
        </Button>
        <Button disabled={page >= totalPages} onClick={onNext}>
          Next →
        </Button>
      </div>
    </div>
  );
}
