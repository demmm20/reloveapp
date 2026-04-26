import type {
  CategoryFlat,
  CategoryNode,
  RawCategoryNode,
} from "@/types/catalog";

/** Build path preview dari parentId dan flat list. */
export function buildPathPreview(
  parentId: string | null,
  currentSlug: string,
  flat: CategoryFlat[],
): string {
  if (!parentId) return currentSlug || "";
  const parent = flat.find((c) => c._id === parentId);
  if (!parent) return currentSlug || "";
  return currentSlug ? `${parent.path}/${currentSlug}` : parent.path;
}

/** Flatten tree → array (untuk dropdown & search). */
export function flattenTree(nodes: CategoryNode[]): CategoryFlat[] {
  const result: CategoryFlat[] = [];

  function traverse(node: CategoryNode): void {
    result.push({
      _id: node._id,
      name: node.name,
      slug: node.slug,
      parentId: node.parentId,
      ancestors: node.ancestors,
      path: node.path,
      depth: node.depth,
      isActive: node.isActive ?? true,
      childCount: node.childCount,
      sort: node.sort,
      totalProducts: node.totalProducts,
      totalBrands: node.totalBrands,
      createdAt: node.createdAt || "",
      updatedAt: node.updatedAt || "",
    });
    node.children.forEach(traverse);
  }

  nodes.forEach(traverse);
  return result;
}

/** Filter tree by search query (recursive). */
export function filterTreeBySearch(nodes: CategoryNode[], q: string): CategoryNode[] {
  const result: CategoryNode[] = [];

  for (const node of nodes) {
    const matches =
      node.name.toLowerCase().includes(q) || node.slug.toLowerCase().includes(q);
    const filteredChildren =
      node.children.length > 0 ? filterTreeBySearch(node.children, q) : [];

    if (matches || filteredChildren.length > 0) {
      result.push({
        ...node,
        children: filteredChildren,
        isSearchMatch: matches,
      });
    }
  }

  return result;
}

/** Add isSearchMatch field to raw category nodes. */
export function addSearchMatch(nodes: RawCategoryNode[]): CategoryNode[] {
  return nodes.map((node) => ({
    ...node,
    isActive: node.isActive ?? true,
    children: node.children?.length ? addSearchMatch(node.children) : [],
    isSearchMatch: true,
    createdAt: node.createdAt ?? "",
    updatedAt: node.updatedAt ?? "",
  }));
}
