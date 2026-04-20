import { apiCall } from "@/lib/axios";

export type FaqItem = {
  _id: string;
  category: string;
  question: string;
  answer: string;
  sort: number;
  isActive: boolean;
  createdAt?: string;
};

export type CreateFaqPayload = Omit<FaqItem, "_id" | "createdAt">;
export type UpdateFaqPayload = Partial<Omit<FaqItem, "_id" | "createdAt">>;

export type ReorderFaqItem = { id: string; sort: number };

export const faqService = {
  getAll: () =>
    apiCall.get<FaqItem[]>("/faq/admin").then((r) => r.data),

  create: (payload: CreateFaqPayload) =>
    apiCall.post<FaqItem>("/faq/admin", payload).then((r) => r.data),

  update: (id: string, payload: UpdateFaqPayload) =>
    apiCall.patch<FaqItem>(`/faq/admin/${id}`, payload).then((r) => r.data),

  delete: (id: string) =>
    apiCall.delete<void>(`/faq/admin/${id}`).then(() => undefined),

  reorder: (items: ReorderFaqItem[]) =>
    apiCall.patch<void>("/faq/admin/reorder", { items }).then(() => undefined),
};
