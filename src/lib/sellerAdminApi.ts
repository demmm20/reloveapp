// ==========================
// /src/lib/sellerAdminApi.ts
// ==========================
import { httpGet, httpPatch, httpPost, httpPut } from "./http";

/** ---- Types matching BE + FE needs ---- */

export type SellerRegStatus = "draft" | "pending" | "approved" | "rejected";

// Raw image ref from BE (may contain publicId, but we ignore it on FE)
type RawImageRef = {
  uploaded?: boolean;
  publicId?: string | null;
};

// Raw personalData shape from BE (KTP OCR fields)
export type RawPersonalData = {
  NIK?: string | null;
  Nama?: string | null;
  "Tempat/Tgl Lahir"?: string | null;
  "Jenis Kelamin"?: string | null;
  Alamat?: string | null;
  "RT/RW"?: string | null;
  "Kel/Desa"?: string | null;
  Kecamatan?: string | null;
  "Kabupaten/Kota"?: string | null;
  Provinsi?: string | null;
  Agama?: string | null;
  "Status Perkawinan"?: string | null;
  Pekerjaan?: string | null;
  Kewarganegaraan?: string | null;
  "Berlaku Hingga"?: string | null;
  [key: string]: string | null | undefined;
};

// FE-friendly personalData used in your components
export type PersonalData = {
  fullName?: string | null; // from Nama
  nik?: string | null; // from NIK
  dateOfBirth?: string | null; // ISO-ish string derived from "Tempat/Tgl Lahir"
  placeOfBirth?: string | null; // from "Tempat/Tgl Lahir"
  gender?: string | null; // normalized from "Jenis Kelamin"
  address?: string | null; // combined Alamat + RT/RW + Kel/Desa + Kecamatan + Kab/Kota + Provinsi
  /** raw KTP fields if you ever need debugging */
  raw?: RawPersonalData;
};

export type ReviewInfo = {
  reviewedBy: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
};

export type DivisionInfo = {
  businessEntity?: string | null;
  sizeType?: string | null;
  useCase?: string | null;
  socialMediaUrl?: string | null;
  postalCode?: string | null;
};

export type AdminRegistrationItem = {
  _id: string; // userId
  status: SellerRegStatus;
  ktp: { uploaded: boolean };
  selfie: { uploaded: boolean };
  personalData: PersonalData;
  divisionInfo?: DivisionInfo;
  review: ReviewInfo;
  retryCount: number;
  nextRetryAt: string | null;
  createdAt: string;
  updatedAt: string;
  userEmail?: string | null;
};

export type AdminListResponse = {
  items: AdminRegistrationItem[];
  total: number;
  page: number;
  pages: number;
};

export type AdminListParams = Partial<{
  status: SellerRegStatus;
  q: string;
  reviewerId: string;
  from: string; // ISO date
  to: string; // ISO date
  sort: "newest" | "oldest";
  page: number;
  limit: number;
}>;

// Raw shape coming from BE (we normalize it)
type AdminRegistrationRaw = {
  _id: string;
  status: SellerRegStatus;
  ktp?: RawImageRef;
  selfie?: RawImageRef;
  personalData?: RawPersonalData;
  divisionInfo?: DivisionInfo;
  review?: {
    reviewedBy?: string | null;
    reviewedAt?: string | Date | null;
    rejectionReason?: string | null;
  };
  retryCount?: number;
  nextRetryAt?: string | Date | null;
  createdAt: string | Date;
  updatedAt: string | Date;
  userEmail?: string | null;
  // other fields from BE are ignored
};

type AdminListResponseRaw = {
  items: AdminRegistrationRaw[];
  total: number;
  page: number;
  pages: number;
};

export type DocumentUrlResponse = {
  url: string;
  /** ISO timestamp when this signed URL expires */
  expiresAt: string;
};

/** ----- Helpers to normalize BE → FE shapes ----- */

function toIsoOrString(v: string | Date | null | undefined): string {
  if (!v) return "";
  if (v instanceof Date) return v.toISOString();
  const d = new Date(v);
  if (!Number.isNaN(d.getTime())) return d.toISOString();
  return String(v);
}

function toIsoOrNull(v: string | Date | null | undefined): string | null {
  if (!v) return null;
  if (v instanceof Date) return v.toISOString();
  const d = new Date(v);
  if (!Number.isNaN(d.getTime())) return d.toISOString();
  return String(v);
}

function normalizeImageRef(raw?: RawImageRef): { uploaded: boolean } {
  return { uploaded: !!raw?.uploaded };
}

function tryParseDobFromTempatTglLahir(field?: string | null): {
  placeOfBirth: string | null;
  dateOfBirth: string | null;
} {
  if (!field) return { placeOfBirth: null, dateOfBirth: null };

  const [placePart, datePartRaw] = field.split(",");
  const placeOfBirth = placePart?.trim() || null;

  if (!datePartRaw) {
    return { placeOfBirth, dateOfBirth: null };
  }

  const cleaned = datePartRaw.trim().replace(/[^\d/\\-]/g, "");
  // expect dd-mm-yyyy or dd/mm/yyyy
  const m = cleaned.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
  if (!m) {
    // fallback: just store raw string
    return { placeOfBirth, dateOfBirth: cleaned || null };
  }

  const dd = Number(m[1]);
  const mm = Number(m[2]);
  const yyyy = Number(m[3]);
  const iso = `${yyyy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(
    2,
    "0"
  )}`;

  return { placeOfBirth, dateOfBirth: iso };
}

function normalizeGender(raw?: string | null): string | null {
  if (!raw) return null;
  const s = raw.trim().toUpperCase();
  if (s.startsWith("L") || s.includes("LAKI")) return "male";
  if (s.startsWith("P") || s.includes("PEREMPUAN")) return "female";
  return raw;
}

function buildAddress(raw?: RawPersonalData): string | null {
  if (!raw) return null;
  const parts: string[] = [];
  if (raw.Alamat) parts.push(raw.Alamat);
  if (raw["RT/RW"]) parts.push(`RT/RW ${raw["RT/RW"]}`);
  if (raw["Kel/Desa"]) parts.push(raw["Kel/Desa"]);
  if (raw.Kecamatan) parts.push(raw.Kecamatan);
  if (raw["Kabupaten/Kota"]) parts.push(raw["Kabupaten/Kota"]);
  if (raw.Provinsi) parts.push(raw.Provinsi);
  const joined = parts.join(", ").trim();
  return joined || null;
}

function normalizePersonalData(raw?: RawPersonalData): PersonalData {
  if (!raw) return { raw: {} };

  const { placeOfBirth, dateOfBirth } = tryParseDobFromTempatTglLahir(
    raw["Tempat/Tgl Lahir"] ?? null
  );

  return {
    fullName: raw.Nama ?? null,
    nik: raw.NIK ?? null,
    dateOfBirth,
    placeOfBirth,
    gender: normalizeGender(raw["Jenis Kelamin"] ?? null),
    address: buildAddress(raw),
    raw,
  };
}

function normalizeReview(raw?: AdminRegistrationRaw["review"]): ReviewInfo {
  return {
    reviewedBy: raw?.reviewedBy ?? null,
    reviewedAt: raw?.reviewedAt ? toIsoOrString(raw.reviewedAt) : null,
    rejectionReason: raw?.rejectionReason ?? null,
  };
}

function normalizeRegistration(
  raw: AdminRegistrationRaw
): AdminRegistrationItem {
  return {
    _id: raw._id,
    status: raw.status,
    ktp: normalizeImageRef(raw.ktp),
    selfie: normalizeImageRef(raw.selfie),
    personalData: normalizePersonalData(raw.personalData),
    divisionInfo: raw.divisionInfo ?? {},
    review: normalizeReview(raw.review),
    retryCount: raw.retryCount ?? 0,
    nextRetryAt: raw.nextRetryAt ? toIsoOrNull(raw.nextRetryAt) : null,
    createdAt: toIsoOrString(raw.createdAt),
    updatedAt: toIsoOrString(raw.updatedAt),
    userEmail: raw.userEmail ?? null,
  };
}

/** ---- Public API used by admin FE ---- */

export const sellerAdminApi = {
  /** Admin list registrations (filter + pagination + sorting) */
  async list(
    params: AdminListParams,
    signal?: AbortSignal
  ): Promise<AdminListResponse> {
    const qs = new URLSearchParams();
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") {
        qs.append(k, String(v));
      }
    });

    const raw = await httpGet<AdminListResponseRaw>(
      `/seller/admin/registrations${qs.toString() ? `?${qs}` : ""}`,
      signal
    );

    return {
      total: raw.total,
      page: raw.page,
      pages: raw.pages,
      items: raw.items.map(normalizeRegistration),
    };
  },

  /** Admin get single registration detail by userId */
  async getOne(
    userId: string,
    signal?: AbortSignal
  ): Promise<AdminRegistrationItem> {
    const raw = await httpGet<AdminRegistrationRaw>(
      `/seller/admin/registration/${userId}`,
      signal
    );
    return normalizeRegistration(raw);
  },

  /** Admin approve registration */
  async approve(
    userId: string,
    signal?: AbortSignal
  ): Promise<AdminRegistrationItem> {
    const raw = await httpPost<AdminRegistrationRaw>(
      `/seller/admin/registration/${userId}/approve`,
      {},
      signal
    );
    return normalizeRegistration(raw);
  },
  /** Admin reject registration (server enforces 7-day retry window) */
  async reject(
    userId: string,
    reason: string,
    signal?: AbortSignal
  ): Promise<AdminRegistrationItem> {
    const raw = await httpPost<AdminRegistrationRaw>(
      `/seller/admin/registration/${userId}/reject`,
      { reason },
      signal
    );
    return normalizeRegistration(raw);
  },

  /** Admin update review note (mapped to review.rejectionReason on BE) */
  async updateNote(
    userId: string,
    note: string,
    signal?: AbortSignal
  ): Promise<AdminRegistrationItem> {
    const raw = await httpPut<AdminRegistrationRaw>(
      `/seller/admin/registration/${userId}/review-note`,
      { note },
      signal
    );
    return normalizeRegistration(raw);
  },

  /** Admin update division info (business entity, use case, postal code, etc.) */
  async updateDivisionInfo(
    userId: string,
    divisionInfo: DivisionInfo,
    signal?: AbortSignal
  ): Promise<AdminRegistrationItem> {
    const raw = await httpPatch<AdminRegistrationRaw>(
      `/seller/admin/registration/${userId}/division-info`,
      divisionInfo,
      signal
    );
    return normalizeRegistration(raw);
  },

  /** Get signed, time-limited URL for KTP/selfie for admin review */
  async getDocumentUrl(
    userId: string,
    type: "ktp" | "selfie",
    signal?: AbortSignal
  ): Promise<DocumentUrlResponse> {
    try {
      return await httpGet<DocumentUrlResponse>(
        `/seller/admin/registration/${userId}/documents/${type}`,
        signal
      );
    } catch (err) {
      const qs = new URLSearchParams({ type });
      return httpGet<DocumentUrlResponse>(
        `/seller/admin/registration/${userId}/document?${qs.toString()}`,
        signal
      );
    }
  },

  /** Get signed URL for KTP/selfie (same as getDocumentUrl) */
  async getDocumentRawUrl(
    userId: string,
    type: "ktp" | "selfie",
    signal?: AbortSignal
  ): Promise<{ url: string }> {
    let res: DocumentUrlResponse;
    try {
      res = await httpGet<DocumentUrlResponse>(
        `/seller/admin/registration/${userId}/documents/${type}`,
        signal
      );
    } catch (err) {
      const qs = new URLSearchParams({ type });
      res = await httpGet<DocumentUrlResponse>(
        `/seller/admin/registration/${userId}/document-raw?${qs.toString()}`,
        signal
      );
    }
    return { url: res.url };
  },

  /** Get seller info (public endpoint) - returns seller stats + basic identity */
  async getSellerInfo(
    sellerId: string,
    signal?: AbortSignal
  ): Promise<{
    id: string;
    username: string | null;
    avatarUrl: string | null;
    city: string | null;
    sellerRegisteredAt: string | null;
    productCount: number;
    productSoldCount: number;
    hasVoucher: boolean;
    isCrownSeller: boolean;
    ratingCount: number;
    ratingSum: number;
    avgRating: number;
  }> {
    return httpGet<any>(`/seller/${sellerId}/info`, signal);
  },

  /** Get seller rating statistics */
  async getSellerRating(
    sellerId: string,
    signal?: AbortSignal
  ): Promise<{
    ratingCount: number;
    ratingSum: number;
    averageRating: number;
  }> {
    return httpGet<any>(`/seller/${sellerId}/rating`, signal);
  },

  /** Admin suspend seller */
  async suspendSeller(
    userId: string,
    reason?: string,
    signal?: AbortSignal
  ): Promise<{ ok: boolean }> {
    return httpPatch<any>(
      `/seller/admin/sellers/${userId}/suspend`,
      { reason },
      signal
    );
  },

  /** Admin unsuspend seller */
  async unsuspendSeller(
    userId: string,
    signal?: AbortSignal
  ): Promise<{ ok: boolean }> {
    return httpPatch<any>(
      `/seller/admin/sellers/${userId}/unsuspend`,
      {},
      signal
    );
  },

  /** Admin revoke seller access (removes seller role, keeps registration) */
  async revokeSellerAccess(
    userId: string,
    reason?: string,
    signal?: AbortSignal
  ): Promise<{ ok: boolean }> {
    return httpPatch<any>(
      `/seller/admin/sellers/${userId}/revoke-access`,
      { reason },
      signal
    );
  },
};
