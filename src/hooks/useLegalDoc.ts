import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  legalService,
  LegalContentScope,
  LegalContentType,
  LegalDoc,
  PublishStatus,
} from "@/service/legalService";

export const legalKeys = {
  doc: (scope: LegalContentScope, type: LegalContentType) =>
    ["legal", scope, type] as const,
  history: (scope: LegalContentScope, type: LegalContentType) =>
    ["legal-history", scope, type] as const,
};

export type SavePayload = { content: string; status: PublishStatus };

export function useLegalDoc(scope: LegalContentScope, type: LegalContentType) {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: legalKeys.doc(scope, type),
    queryFn: () => legalService.get(scope, type),
    retry: false,
    staleTime: 0, // legal docs need to be current
  });

  const saveMut = useMutation<LegalDoc, Error, SavePayload>({
    mutationFn: ({ content, status }) =>
      legalService.upsert(scope, type, content, status),
    onSuccess: (updated) => {
      queryClient.setQueryData(legalKeys.doc(scope, type), updated);
      queryClient.invalidateQueries({
        queryKey: legalKeys.history(scope, type),
      });
    },
  });

  return { data, isLoading, isError, saveMut };
}

export type UseLegalDocReturn = ReturnType<typeof useLegalDoc>;

export function useLegalHistory(
  scope: LegalContentScope,
  type: LegalContentType,
  enabled: boolean,
) {
  return useQuery({
    queryKey: legalKeys.history(scope, type),
    queryFn: () => legalService.getHistory(scope, type),
    enabled,
    staleTime: 30 * 1000,
  });
}
