// components/categories/BrandCategoryAccordion.tsx
import CategoryTree from "./CategoryTree";
import type { CategoryTreeProps } from "./CategoryTree";
import type { CategorySearchResult } from "../../types/brand";

/** Build a CategorySearchResult from a tree node + its ancestors */
function toResult(
  node: {
    _id: string;
    name: string;
    slug: string;
    depth: number;
    sort?: number | null;
    childCount?: number;
  },
  ancestors: Array<{ _id: string; name: string; slug: string }>
): CategorySearchResult {
  const breadcrumb = [...ancestors.map((a) => a.name), node.name].join(" → ");
  const fullPath = [...ancestors.map((a) => a.slug), node.slug].join("/");
  return {
    _id: node._id,
    name: node.name,
    slug: node.slug,
    depth: node.depth,
    sort: node.sort ?? null,
    childCount: node.childCount ?? 0,
    hasChildren: (node.childCount ?? 0) > 0,
    breadcrumb,
    fullPath,
    ancestors,
  };
}

type Props = Pick<
  CategoryTreeProps,
  "onError" | "className" | "height" | "accordionMode" | "expandOnRowClick"
> & {
  /** Called when user clicks the “Add” action */
  onPick: (item: CategorySearchResult) => void;
  /** Also expand the node after Add (defaults to true) */
  expandAfterAdd?: boolean;
  /** Custom label for the action button (defaults to "Add") */
  buttonLabel?: string;
};

export default function BrandCategoryAccordion({
  onPick,
  onError,
  className,
  height = 360,
  accordionMode = true,
  expandOnRowClick = true,
  expandAfterAdd = true,
  buttonLabel = "Add",
}: Props) {
  return (
    <CategoryTree
      className={className}
      height={height}
      accordionMode={accordionMode}
      expandOnRowClick={expandOnRowClick}
      onError={onError}
      // Render a right-side “Add” action per row
      renderActions={({ node, ancestors, expand }) => (
        <button
          type="button"
          onClick={async () => {
            onPick(toResult(node, ancestors));
            if (expandAfterAdd) await expand(); // show children after adding
          }}
          className="text-xs px-2 py-1 rounded-md border border-slate-300 hover:bg-slate-50 dark:border-gray-700 dark:hover:bg-white/10"
          title={buttonLabel}
        >
          {buttonLabel}
        </button>
      )}
    />
  );
}
