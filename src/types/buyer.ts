export type BuyerSort = "newest" | "oldest";

// Mirrors GET /admin/users/buyers row shape
// (see relove-be: AdminUsersService.getBuyerList → $project)
export interface Buyer {
  _id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  email: string | null;
  phone: string | null;
  gender: "male" | "female" | null;
  bio: string | null;
  isProfileComplete: boolean;
  followerCount: number;
  followingCount: number;
  createdAt: string;
}

export interface BuyerKpiTrends {
  totalBuyers: number | null;
  transactingBuyers: number | null;
  repeatPurchaseRate: number | null;
  refundRate: number | null;
}

export interface BuyerKpi {
  totalBuyers: number;
  transactingBuyers: number;
  repeatPurchaseRate: number;
  refundRate: number;
  trends?: BuyerKpiTrends;
}

export interface BuyerPaging {
  page: number;
  limit: number;
  total: number;
  hasNext: boolean;
}

export interface BuyerListResponse {
  kpis: BuyerKpi;
  data: Buyer[];
  paging: BuyerPaging;
}

export type BuyerAccountStatus = "active" | "suspended" | "deleted";

// Mirrors GET /admin/users/buyers/:id
// (see relove-be: AdminUsersOrchestrationService.getBuyerDetail)
export interface BuyerDetail {
  _id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  gender: string | null;
  bio: string | null;
  email: string | null;
  phone: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  isVerified: boolean;
  followerCount: number;
  followingCount: number;
  createdAt: string;
  accountStatus: BuyerAccountStatus | string;
  totalOrders: number;
  totalSpent: number;
}

export interface BuyerSearchParams {
  q?: string;
  sort?: BuyerSort;
  page: number;
  limit: number;
}

export interface SendPushNotificationParams {
  title: string;
  body: string;
}

export interface SendPushNotificationResult {
  ok: boolean;
  userId: string;
  devicesNotified: number;
  notificationId?: string;
}
