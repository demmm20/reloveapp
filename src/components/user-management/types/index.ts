// src/components/user-management/types/index.ts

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
  totalOrders: number;
  lastActivity: string | null;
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
  trends: BuyerKpiTrends;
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

export interface BuyerDetail {
  _id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  email: string | null;
  phone: string | null;
  createdAt: string;
  accountStatus: "active" | "suspended" | "deleted";
  totalOrders: number;
  totalSpent: number;
}

export interface BuyerSearchParams {
  q?: string;
  page: number;
  limit: number;
}

export interface SendPushNotificationParams {
  title: string;
  body: string;
}
