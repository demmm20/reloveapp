export type ProductStatus = "active" | "archived";
export type DateRangePreset = "7d" | "30d" | "90d" | "custom";

export interface AdminProduct {
  _id:         string;
  name:        string;
  image:       string;
  brand:       string;
  seller:      string;
  category:    string;
  status:      ProductStatus;
  price:       number;
  stock:       number;
  lastUpdated: string | number;
}

/** Filters yang dikirim ke API (hanya field yang diterima backend) */
export interface ProductFilters {
  page:      number;
  limit:     number;
  search?:   string;
  status?:   ProductStatus;
  dateFrom?: string;
  dateTo?:   string;
}

/** UI state lengkap termasuk preset picker — disimpan di PageClient */
export interface ProductUIFilters {
  search:     string;
  status:     ProductStatus | "all";
  datePreset: DateRangePreset;
  dateFrom:   string;
  dateTo:     string;
  page:       number;
  limit:      number;
}