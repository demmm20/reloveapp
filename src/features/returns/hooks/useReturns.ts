import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { returnsService } from "@/service/returnsService";
import type {
  AdminReturnActionPayload,
  AdminSetApprovedItemsPayload,
  BookReturnShippingPayload,
  ReturnQueueQuery,
} from "../types";

export const returnsKeys = {
  all: ["admin", "returns"] as const,
  queue: (q: ReturnQueueQuery) =>
    [...returnsKeys.all, "queue", q] as const,
  detail: (id: string) => [...returnsKeys.all, "detail", id] as const,
  shippingRates: (id: string) =>
    [...returnsKeys.all, "shipping-rates", id] as const,
};

export const useReturnQueue = (query: ReturnQueueQuery) =>
  useQuery({
    queryKey: returnsKeys.queue(query),
    queryFn: () => returnsService.getQueue(query),
  });

export const useReturnDetail = (id: string | undefined) =>
  useQuery({
    queryKey: returnsKeys.detail(id ?? ""),
    queryFn: () => returnsService.getById(id as string),
    enabled: !!id,
  });

export const useReturnShippingRates = (
  id: string | undefined,
  enabled = false,
) =>
  useQuery({
    queryKey: returnsKeys.shippingRates(id ?? ""),
    queryFn: () => returnsService.getShippingRates(id as string),
    enabled: !!id && enabled,
  });

const useReturnMutationInvalidator = (id: string) => {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: returnsKeys.detail(id) });
    qc.invalidateQueries({ queryKey: returnsKeys.all });
  };
};

export const useForwardReturn = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: AdminReturnActionPayload) =>
      returnsService.forward(id, payload),
    onSuccess: invalidate,
  });
};

export const useRejectReturn = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: AdminReturnActionPayload) =>
      returnsService.reject(id, payload),
    onSuccess: invalidate,
  });
};

export const useRequestBuyerRevision = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: AdminReturnActionPayload) =>
      returnsService.requestBuyerRevision(id, payload),
    onSuccess: invalidate,
  });
};

export const useRequestSellerRevision = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: AdminReturnActionPayload) =>
      returnsService.requestSellerRevision(id, payload),
    onSuccess: invalidate,
  });
};

export const useFinalApproveReturn = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: AdminReturnActionPayload) =>
      returnsService.finalApprove(id, payload),
    onSuccess: invalidate,
  });
};

export const useFinalRejectReturn = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: AdminReturnActionPayload) =>
      returnsService.finalReject(id, payload),
    onSuccess: invalidate,
  });
};

export const useBookReturnShipping = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: BookReturnShippingPayload) =>
      returnsService.bookShipping(id, payload),
    onSuccess: invalidate,
  });
};

export const useDisputeBuyerFault = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: AdminReturnActionPayload) =>
      returnsService.disputeBuyerFault(id, payload),
    onSuccess: invalidate,
  });
};

export const useDisputeSellerFault = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: AdminReturnActionPayload) =>
      returnsService.disputeSellerFault(id, payload),
    onSuccess: invalidate,
  });
};

export const useSetApprovedItems = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: AdminSetApprovedItemsPayload) =>
      returnsService.setApprovedItems(id, payload),
    onSuccess: invalidate,
  });
};

export const useRequestBuyerDisputeEvidence = (id: string) => {
  const invalidate = useReturnMutationInvalidator(id);
  return useMutation({
    mutationFn: (payload: AdminReturnActionPayload) =>
      returnsService.requestBuyerDisputeEvidence(id, payload),
    onSuccess: invalidate,
  });
};
