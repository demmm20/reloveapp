// src/service/sellerVerificationService.ts

import { apiCall } from "@/lib/axios";
import { devConsole } from "@/utils/devConsole";
import type {
  SellerRegistration,
  SellerRegistrationIdentity,
  SellerRegistrationListResponse,
  SellerRegistrationSearchParams,
} from "@/types/sellerVerification";

// ====================================================================
// 🚧 MOCK MODE — remove this entire block when BE is ready (RA-27~30)
// ====================================================================
const USE_MOCK = false;

const generateMockRegistrations = (): SellerRegistration[] => {
  const firstNames = [
    "Jessica",
    "Budi",
    "Sari",
    "Ahmad",
    "Rina",
    "Doni",
    "Maya",
    "Hendra",
    "Fitri",
    "Rizky",
    "Putri",
    "Andi",
    "Citra",
    "Dewi",
    "Eka",
    "Fajar",
    "Gita",
    "Hari",
    "Indah",
    "Joko",
    "Kartika",
    "Lia",
    "Maman",
    "Nina",
    "Oscar",
    "Putra",
    "Queen",
    "Ratna",
    "Sinta",
    "Toni",
    "Umi",
    "Vina",
    "Wawan",
    "Xena",
    "Yoga",
    "Zaki",
    "Agus",
    "Bella",
    "Caca",
    "Deni",
    "Eko",
    "Lina",
    "Rudi",
    "Tina",
    "Bayu",
    "Cindy",
    "Dodi",
    "Eva",
    "Feri",
    "Gina",
  ];

  const lastNames = [
    "Wijaya",
    "Santoso",
    "Dewi",
    "Fauzi",
    "Marlina",
    "Kusuma",
    "Putri",
    "Gunawan",
    "Handayani",
    "Pratama",
    "Sari",
    "Hidayat",
    "Nugroho",
    "Wahyuni",
    "Setiawan",
    "Lestari",
    "Yulianti",
    "Permana",
    "Maulana",
    "Cahyono",
    "Nugraha",
    "Purnama",
    "Rachman",
    "Susanti",
    "Utami",
  ];

  const statuses: Array<"pending" | "active" | "rejected"> = [
    "active",
    "pending",
    "pending",
    "pending",
    "rejected",
    "pending",
    "pending",
    "active",
    "pending",
    "rejected",
    "pending",
    "pending",
    "active",
    "pending",
    "rejected",
    "pending",
    "active",
    "pending",
    "rejected",
    "pending",
  ];

  const results: SellerRegistration[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 100; i++) {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[i % lastNames.length];
    const name = `${firstName} ${lastName}`;
    const username = `${firstName.toLowerCase()}${lastName.toLowerCase()}${i + 1}`;
    const id = (i + 1).toString().padStart(3, "0");

    const joinDate = new Date(today);
    joinDate.setDate(today.getDate() - Math.floor(Math.random() * 365));

    const submittedAt = new Date(today);
    const daysAgo = Math.floor(Math.random() * 60);
    submittedAt.setDate(today.getDate() - daysAgo);

    results.push({
      userId: `verif-user-${id}`,
      name,
      username,
      avatarUrl: null,
      joinDate: joinDate.toISOString(),
      verifStatus: statuses[i % statuses.length],
      submittedAt: submittedAt.toISOString(),
      email: `${username}@gmail.com`,
      phone: `+6285${id}${id}${id}${id}`,
      accountStatus: i % 5 === 0 ? "suspended" : "active",
      totalOrders: Math.floor(Math.random() * 100),
      totalSpent: Math.floor(Math.random() * 10) * 100_000_000,
      rejectionReason:
        statuses[i % statuses.length] === "rejected"
          ? "KTP blurry, please upload clear photo"
          : undefined,
      rejectedAt:
        statuses[i % statuses.length] === "rejected"
          ? new Date().toISOString()
          : undefined,
    });
  }

  return results;
};

const MOCK_REGISTRATIONS = generateMockRegistrations();

const MOCK_IDENTITY: SellerRegistrationIdentity = {
  ktpImageUrl: "https://placehold.co/600x400?text=KTP",
  selfieImageUrl: "https://placehold.co/600x400?text=Selfie",
  name: "Jessica Wijaya",
  nik: "3578086954400005",
  placeAndDateOfBirth: "Surabaya, 12-03-1992",
  gender: "Perempuan",
  address: "Jl. Merpati no 33",
  rtRw: "003/005",
  kelurahan: "Pakis",
  kecamatan: "Sawahan",
  kabupatenKota: "Kota Surabaya",
  provinsi: "Jawa Timur",
  postalCode: "60255",
  religion: "Islam",
  maritalStatus: "Belum Kawin",
  occupation: "Karyawan Swasta",
  nationality: "WNI",
  validUntil: "Seumur Hidup",
  email: "jessicanjay@gmail.com",
  phone: "+6285804782539",
  verifStatus: "rejected",
  rejectionReason: "KTP blurry, please upload clear photo",
  rejectedAt: new Date().toISOString(),
};
// ====================================================================
// 🚧 END MOCK
// ====================================================================

export const getSellerRegistrationList = async (
  params: SellerRegistrationSearchParams,
): Promise<SellerRegistrationListResponse> => {
  // 🚧 MOCK — remove when BE is ready ↓
  if (USE_MOCK) {
    let filtered = [...MOCK_REGISTRATIONS];

    // 1. Filter by search query
    const q = params.q?.toLowerCase() ?? "";
    if (q) {
      filtered = filtered.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.username.toLowerCase().includes(q) ||
          r.email?.toLowerCase().includes(q),
      );
    }

    // 2. Filter by dateRange
    if (params.dateRange && params.dateRange !== "all") {
      const now = new Date();
      let daysToSubtract = 0;
      switch (params.dateRange) {
        case "7d":
          daysToSubtract = 7;
          break;
        case "30d":
          daysToSubtract = 30;
          break;
        case "90d":
          daysToSubtract = 90;
          break;
      }
      const cutoffDate = new Date(now);
      cutoffDate.setDate(now.getDate() - daysToSubtract);

      filtered = filtered.filter((r) => new Date(r.submittedAt) >= cutoffDate);
    }
    filtered = filtered.filter(
      (r) => r.verifStatus === "pending" || r.verifStatus === "rejected",
    );

    // 3. Pagination
    const start = (params.page - 1) * params.limit;
    const end = start + params.limit;
    const paginatedItems = filtered.slice(start, end);

    await new Promise((resolve) => setTimeout(resolve, 300));

    return {
      items: paginatedItems,
      total: filtered.length,
      page: params.page,
      pages: Math.ceil(filtered.length / params.limit),
    };
  }
  // 🚧 MOCK — end ↑

  try {
    const res = await apiCall.get<{
      message: string;
      data: SellerRegistrationListResponse;
    }>("/admin/seller-registrations", {
      params: {
        status: "pending",
        q: params.q || undefined,
        dateRange: params.dateRange,
        page: params.page,
        limit: params.limit,
      },
    });
    return res.data.data;
  } catch (e) {
    devConsole.error("[getSellerRegistrationList error]", e);
    throw e;
  }
};

export const getSellerRegistrationIdentity = async (
  userId: string,
): Promise<SellerRegistrationIdentity> => {
  // 🚧 MOCK — remove when BE is ready ↓
  if (USE_MOCK) {
    return Promise.resolve(MOCK_IDENTITY);
  }
  // 🚧 MOCK — end ↑

  try {
    const res = await apiCall.get<{
      message: string;
      data: SellerRegistrationIdentity;
    }>(`/admin/seller-registrations/${userId}/identity-with-documents`);
    return res.data.data;
  } catch (e) {
    devConsole.error("[getSellerRegistrationIdentity error]", e);
    throw e;
  }
};

export const approveSellerRegistration = async (
  userId: string,
): Promise<void> => {
  // 🚧 MOCK — remove when BE is ready ↓
  if (USE_MOCK) {
    return Promise.resolve();
  }
  // 🚧 MOCK — end ↑

  try {
    await apiCall.post(`/admin/seller-registrations/${userId}/approve`);
  } catch (e) {
    devConsole.error("[approveSellerRegistration error]", e);
    throw e;
  }
};

export const rejectSellerRegistration = async (
  userId: string,
  reason: string,
): Promise<void> => {
  // 🚧 MOCK — remove when BE is ready ↓
  if (USE_MOCK) {
    console.log(`[MOCK] Rejected seller ${userId} with reason: ${reason}`);
    await new Promise((resolve) => setTimeout(resolve, 500));
    return;
  }
  // 🚧 MOCK — end ↑

  try {
    await apiCall.post(`/admin/seller-registrations/${userId}/reject`, {
      reason,
    });
  } catch (e) {
    devConsole.error("[rejectSellerRegistration error]", e);
    throw e;
  }
};
