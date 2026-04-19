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
  getAll: (): Promise<FaqItem[]> =>
    apiCall.get<FaqItem[]>("/faq/admin").then((r) => r.data),

  create: (payload: CreateFaqPayload): Promise<FaqItem> =>
    apiCall.post<FaqItem>("/faq", payload).then((r) => r.data),

  update: (id: string, payload: UpdateFaqPayload): Promise<FaqItem> =>
    apiCall.patch<FaqItem>(`/faq/admin/${id}`, payload).then((r) => r.data),

  delete: (id: string): Promise<{ deleted: boolean }> =>
    apiCall.delete<{ deleted: boolean }>(`/faq/admin/${id}`).then((r) => r.data),

  reorder: (ids: string[]): Promise<FaqItem[]> =>
    apiCall.post<FaqItem[]>("/faq/admin/reorder", { ids }).then((r) => r.data),
};
