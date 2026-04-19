import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { faqService, FaqItem, CreateFaqPayload, UpdateFaqPayload, ReorderFaqItem } from "@/service/faqService";

// ─── Query key factory ────────────────────────────────────────────────────────

export const getFaqsQueryKey = () => ["faqs-admin"] as const;

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useFaqs() {
  return useQuery({
    queryKey: getFaqsQueryKey(),
    queryFn: faqService.getAll,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFaqPayload) => faqService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: getFaqsQueryKey() }),
  });
}

export function useUpdateFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateFaqPayload }) =>
      faqService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: getFaqsQueryKey() }),
  });
}

export function useDeleteFaq() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => faqService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: getFaqsQueryKey() }),
  });
}

export function useReorderFaqs() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: ReorderFaqItem[]) => faqService.reorder(items),
    onSuccess: () => qc.invalidateQueries({ queryKey: getFaqsQueryKey() }),
    onError: () => qc.invalidateQueries({ queryKey: getFaqsQueryKey() }),
  });
}

export type UseFaqsReturn = ReturnType<typeof useFaqs>;
export type { FaqItem };
