// ============================================================
// PRODUCT TYPES — Catalog Module
// ============================================================

export type ProductStatus = "active" | "archived";
export type DateRangePreset = "7d" | "30d" | "90d" | "custom";

export interface AdminProduct {
  _id: string;
  name: string;
  image: string;
  brand: string;
  seller: string;
  category: string;
  status: ProductStatus;
  price: number;
  stock: number;
  lastUpdated: string | number;
}

export interface ProductFilters {
  search: string;
  status: ProductStatus | "all";
  datePreset: DateRangePreset;
  dateFrom: string;
  dateTo: string;
  page: number;
  limit: number;
}

// DEBT-04: ProductUIFilters — full UI state termasuk date preset & custom range
export interface ProductUIFilters {
  search: string;
  status: ProductStatus | "all";
  datePreset: DateRangePreset;
  dateFrom: string;
  dateTo: string;
  page: number;
  limit: number;
}

export interface ProductsResponse {
  data: AdminProduct[];
  total: number;
}

export interface UpdateVisibilityPayload {
  status: ProductStatus;
}

// ============================================================
// HELPERS
// ============================================================

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

export function presetToRange(preset: DateRangePreset): { from: string; to: string } {
  const today = new Date().toISOString().split("T")[0];
  switch (preset) {
    case "7d": return { from: daysAgo(7), to: today };
    case "30d": return { from: daysAgo(30), to: today };
    case "90d": return { from: daysAgo(90), to: today };
    default: return { from: "", to: "" };
  }
}

export const PRESET_LABELS: Record<DateRangePreset, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  "custom": "Custom range",
};
