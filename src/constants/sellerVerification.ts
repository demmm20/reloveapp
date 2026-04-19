// src/constants/sellerVerification.ts

export const SELLER_VERIFICATION_PAGE_SIZE = 10;

export const getSellerIdentityQueryKey = (userId: string | null) =>
  ["seller-identity", userId];

export const getSellerVerificationListQueryKey = (
  search?: string,
  dateRange?: string,
  page?: number,
) => ["seller-verification-list", search, dateRange, page, SELLER_VERIFICATION_PAGE_SIZE];

export const DATE_RANGE_OPTIONS = [
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 90 days", value: "90d" },
  { label: "All time", value: "all" },
] as const;

export type DateRangeValue = (typeof DATE_RANGE_OPTIONS)[number]["value"];
