// src/types/sellerVerification.ts

export type SellerRegistrationStatus = "pending" | "active" | "rejected";

export interface SellerRegistration {
  userId: string;
  name: string;
  username: string;
  avatarUrl: string | null;
  joinDate: string; // ISO
  verifStatus: SellerRegistrationStatus;
  submittedAt: string; // ISO
  email: string | null;
  phone: string | null;
  accountStatus: "active" | "suspended";
  totalOrders: number;
  totalSpent: number;
  rejectionReason?: string;
  rejectedAt?: string;
  rejectedBy?: string;
}

export interface SellerRegistrationListResponse {
  items: SellerRegistration[];
  total: number;
  page: number;
  pages: number;
}

export interface SellerRegistrationIdentity {
  ktpImageUrl: string | null; 
  selfieImageUrl: string | null; 
  // ktpQuality: "ok" | "blurry" | "invalid";    
  // selfieQuality: "ok" | "blurry" | "invalid"; 
  name: string | null; 
  nik: string | null; 
  dateOfBirth: string | null; 
  address: string | null; 
  email: string | null;
  phone: string | null;
  // nameMatchesAccount: boolean;                
  verifStatus?: "pending" | "active" | "rejected";
  rejectionReason?: string;
  rejectedAt?: string;
}

export interface SellerRegistrationSearchParams {
  q?: string;
  dateRange?: "7d" | "30d" | "90d" | "all";
  page: number;
  limit: number;
}
