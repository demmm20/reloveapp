// components/categories/CategoriesAdminAccordion.tsx
import CategoryTree from "./CategoryTree";
import type { CategoryTreeProps } from "./CategoryTree";

type MinimalNode = { _id: string; name: string; slug: string };

type Props = Pick<
  CategoryTreeProps,
  "onError" | "className" | "height" | "accordionMode" | "expandOnRowClick"
> & {
  onEdit: (node: MinimalNode) => void;
  onDelete?: (node: MinimalNode) => void;
  onAddChild?: (parentId: string) => void; // 👈 new
  showExpandButton?: boolean;
};

export default function CategoriesAdminAccordion({
  onEdit,
  onDelete,
  onAddChild,
  onError,
  className,
  height = 360,
  accordionMode = true,
  expandOnRowClick = true,
  showExpandButton = false,
}: Props) {
  return (
    <CategoryTree
      className={className}
      height={height}
      accordionMode={accordionMode}
      expandOnRowClick={expandOnRowClick}
      onError={onError}
      renderActions={({ node, expand }) => (
        <div className="flex items-center gap-1">
          {onAddChild && (
            <button
              type="button"
              onClick={() => onAddChild(node._id)}
              className="text-[11px] px-1.5 py-0.5 rounded border border-slate-200 hover:bg-slate-50 dark:border-gray-700 dark:hover:bg-white/10"
              title="Add child"
            >
              Add
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              onEdit({ _id: node._id, name: node.name, slug: node.slug })
            }
            className="text-xs px-2 py-1 rounded-md border border-slate-300 hover:bg-slate-50 dark:border-gray-700 dark:hover:bg-white/10"
            title="Edit category"
          >
            Edit
          </button>

          {onDelete && (
            <button
              type="button"
              onClick={() =>
                onDelete({ _id: node._id, name: node.name, slug: node.slug })
              }
              className="text-[11px] px-1.5 py-0.5 rounded border border-red-300 text-red-600 hover:bg-red-50 dark:border-red-700/60 dark:text-red-400 dark:hover:bg-white/10"
              title="Delete category"
            >
              Delete
            </button>
          )}

          {showExpandButton && (
            <button
              type="button"
              onClick={expand}
              className="text-[11px] px-1.5 py-0.5 rounded border border-slate-200 hover:bg-slate-50 dark:border-gray-700 dark:hover:bg-white/10"
              title="Show children"
            >
              Show
            </button>
          )}
        </div>
      )}
    />
  );
}
