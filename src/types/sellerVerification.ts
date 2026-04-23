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
  // Document images (signed GCS URLs, expire in 15 minutes)
  ktpImageUrl: string | null;
  selfieImageUrl: string | null;
  // Core identity (from KTP)
  name: string | null;
  nik: string | null;
  placeAndDateOfBirth: string | null; // "KOTA, DD-MM-YYYY"
  gender: string | null;
  // Address components (as written on KTP)
  address: string | null;
  rtRw: string | null;
  kelurahan: string | null;
  kecamatan: string | null;
  kabupatenKota: string | null;
  provinsi: string | null;
  postalCode: string | null;
  // Demographics (from KTP)
  religion: string | null;
  maritalStatus: string | null;
  occupation: string | null;
  nationality: string | null;
  validUntil: string | null;
  // Contact (from auth_users — not on KTP)
  email: string | null;
  phone: string | null;
  // Review state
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
