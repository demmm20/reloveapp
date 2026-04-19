import { apiCall } from "@/lib/axios";

export type FaqItem = {
  _id: string;
  category: string;
  question: string;
  answer: string;
  orderIndex: number;
  createdAt?: string;
};

export type CreateFaqPayload = Omit<FaqItem, "_id" | "createdAt">;
export type UpdateFaqPayload = Partial<Omit<FaqItem, "_id" | "createdAt">>;

export const faqService = {
  getAll: () =>
    apiCall.get<FaqItem[]>("/faq/admin").then((r) => r.data),

  create: (payload: CreateFaqPayload) =>
    apiCall.post<FaqItem>("/faq", payload).then((r) => r.data),

  update: (id: string, payload: UpdateFaqPayload) =>
    apiCall.patch<FaqItem>(`/faq/admin/${id}`, payload).then((r) => r.data),

  delete: (id: string) =>
    apiCall.delete<{ deleted: boolean }>(`/faq/admin/${id}`).then((r) => r.data),

  reorder: (ids: string[]) =>
    apiCall.post<FaqItem[]>("/faq/admin/reorder", { ids }).then((r) => r.data),
};
