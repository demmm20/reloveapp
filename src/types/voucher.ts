// src/types/voucher.ts
export type DiscountType = "percentage" | "fixed";
export type VoucherScope = "store" | "category" | "brand";

export interface VoucherDTO {
  _id?: string;
  code: string;
  description?: string;
  discountType?: DiscountType;
  discountValue?: number;
  minPurchase?: number;
  maxUsagePerUser?: number;
  scope: VoucherScope; // ⬅️ NEW
  scopeRef: string; // e.g. store/category/brand ObjectId
  expiresAt: string;
  isReferral: boolean;
  referralRewardReferrer?: number;
  referralRewardReferee?: number;
}
