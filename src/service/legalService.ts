import { apiCall } from "@/lib/axios";

export type LegalContentType = "tnc" | "privacy_policy";
export type LegalContentScope = "app" | "voucher" | "seller_registration";
export type PublishStatus = "draft" | "published";

export type ContentVersion = {
  content: string;
  status: PublishStatus;
  savedAt: string;
};

export type LegalDoc = {
  scope: LegalContentScope;
  type: LegalContentType;
  content: string;
  status: PublishStatus;
  updatedAt: string;
};

export const legalService = {
  get: (scope: LegalContentScope, type: LegalContentType): Promise<LegalDoc> =>
    apiCall
      .get<LegalDoc>(`/legal-content/${scope}/${type}`)
      .then((r) => r.data),

  upsert: (
    scope: LegalContentScope,
    type: LegalContentType,
    content: string,
    status: PublishStatus,
  ): Promise<LegalDoc> =>
    apiCall
      .put<LegalDoc>(`/legal-content/${scope}/${type}`, { content, status })
      .then((r) => r.data),

  getHistory: (
    scope: LegalContentScope,
    type: LegalContentType,
  ): Promise<ContentVersion[]> =>
    apiCall
      .get<ContentVersion[]>(`/legal-content/${scope}/${type}/history`)
      .then((r) => r.data),
};
