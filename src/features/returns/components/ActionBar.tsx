"use client";

import { useState } from "react";
import Button from "@/components/ui/button/Button";
import ActionDialog from "./ActionDialog";
import ShippingRatesDialog from "./ShippingRatesDialog";
import ApprovedItemsDialog from "./ApprovedItemsDialog";
import {
  ADMIN_ACTIONS_BY_STATUS,
  ADMIN_ACTION_META,
  type AdminActionKey,
} from "../constants";
import {
  useBookReturnShipping,
  useDisputeBuyerFault,
  useDisputeSellerFault,
  useFinalApproveReturn,
  useFinalRejectReturn,
  useForwardReturn,
  useRejectReturn,
  useRequestBuyerDisputeEvidence,
  useRequestBuyerRevision,
  useRequestSellerRevision,
  useSetApprovedItems,
} from "../hooks/useReturns";
import type { ReturnRequest } from "../types";

interface Props {
  data: ReturnRequest;
}

type DialogKey =
  | null
  | "forward"
  | "reject"
  | "request-revision"
  | "request-seller-revision"
  | "final-approve"
  | "final-reject"
  | "dispute-buyer-fault"
  | "dispute-seller-fault"
  | "request-buyer-dispute-evidence"
  | "book-shipping"
  | "set-approved-items";

const ACTION_DIALOG_COPY: Partial<
  Record<
    AdminActionKey,
    { title: string; description: string; confirmLabel: string }
  >
> = {
  forward: {
    title: "Forward Return to Seller",
    description:
      "Setelah diteruskan, seller akan diminta menyetujui atau menolak return.",
    confirmLabel: "Forward",
  },
  reject: {
    title: "Reject Return Request",
    description: "Return akan ditolak dan order kembali DELIVERED. Tidak ada refund.",
    confirmLabel: "Reject",
  },
  "request-revision": {
    title: "Request Buyer Revision",
    description:
      "Minta buyer melengkapi foto / video / deskripsi. Status akan berubah menjadi NEEDS_REVISION.",
    confirmLabel: "Request Revision",
  },
  "request-seller-revision": {
    title: "Request Seller Revision",
    description:
      "Minta seller melengkapi bukti banding. Status akan menjadi NEEDS_SELLER_REVISION.",
    confirmLabel: "Request Revision",
  },
  "final-approve": {
    title: "Side with Buyer (Final Approve)",
    description: "Setujui return, lanjut ke proses return shipping. Fault = seller.",
    confirmLabel: "Approve",
  },
  "final-reject": {
    title: "Side with Seller (Final Reject)",
    description: "Tolak return final. Fault = buyer, tidak ada refund.",
    confirmLabel: "Reject",
  },
  "dispute-buyer-fault": {
    title: "Rule Buyer at Fault",
    description:
      "Dispute resolved — barang tetap di seller, order selesai tanpa refund.",
    confirmLabel: "Rule Buyer Fault",
  },
  "dispute-seller-fault": {
    title: "Rule Seller at Fault",
    description:
      "Dispute resolved — lanjutkan refund dan beri penalty ke seller.",
    confirmLabel: "Rule Seller Fault",
  },
  "request-buyer-dispute-evidence": {
    title: "Request Buyer Packing Evidence",
    description:
      "Meneruskan bukti unboxing seller ke buyer, meminta buyer kirim bukti packing.",
    confirmLabel: "Send Request",
  },
};

export default function ActionBar({ data }: Props) {
  const actions = ADMIN_ACTIONS_BY_STATUS[data.status] ?? [];
  const [dialog, setDialog] = useState<DialogKey>(null);
  const close = () => setDialog(null);

  const forward = useForwardReturn(data._id);
  const reject = useRejectReturn(data._id);
  const requestBuyerRevision = useRequestBuyerRevision(data._id);
  const requestSellerRevision = useRequestSellerRevision(data._id);
  const finalApprove = useFinalApproveReturn(data._id);
  const finalReject = useFinalRejectReturn(data._id);
  const bookShipping = useBookReturnShipping(data._id);
  const disputeBuyer = useDisputeBuyerFault(data._id);
  const disputeSeller = useDisputeSellerFault(data._id);
  const requestBuyerDisputeEvidence = useRequestBuyerDisputeEvidence(data._id);
  const setApprovedItems = useSetApprovedItems(data._id);

  if (!actions.length) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-5 text-theme-sm text-gray-500 dark:border-white/[0.05] dark:bg-white/[0.03]">
        Tidak ada admin action yang tersedia pada status ini.
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-white/[0.05] dark:bg-white/[0.03]">
        <h3 className="text-theme-sm font-semibold text-gray-800 dark:text-white/90">
          Admin Actions
        </h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {actions.map((key) => {
            const meta = ADMIN_ACTION_META[key];
            const variant =
              meta.tone === "neutral" ? "outline" : "primary";
            return (
              <Button
                key={key}
                size="sm"
                variant={variant}
                onClick={() => setDialog(key as DialogKey)}
              >
                {meta.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Text action dialogs */}
      {(
        [
          "forward",
          "reject",
          "request-revision",
          "request-seller-revision",
          "final-approve",
          "final-reject",
          "dispute-buyer-fault",
          "dispute-seller-fault",
          "request-buyer-dispute-evidence",
        ] as const
      ).map((key) => {
        const copy = ACTION_DIALOG_COPY[key];
        if (!copy) return null;
        const isOpen = dialog === key;
        const tone =
          key === "reject" ||
          key === "final-reject" ||
          key === "dispute-buyer-fault"
            ? "danger"
            : key === "final-approve" || key === "dispute-seller-fault"
              ? "success"
              : "primary";
        const run = (payload: { message: string; notes?: string }) => {
          const mutation = (() => {
            switch (key) {
              case "forward":
                return forward;
              case "reject":
                return reject;
              case "request-revision":
                return requestBuyerRevision;
              case "request-seller-revision":
                return requestSellerRevision;
              case "final-approve":
                return finalApprove;
              case "final-reject":
                return finalReject;
              case "dispute-buyer-fault":
                return disputeBuyer;
              case "dispute-seller-fault":
                return disputeSeller;
              case "request-buyer-dispute-evidence":
                return requestBuyerDisputeEvidence;
            }
          })();
          mutation.mutate(payload, { onSuccess: close });
        };
        const mutation = (() => {
          switch (key) {
            case "forward":
              return forward;
            case "reject":
              return reject;
            case "request-revision":
              return requestBuyerRevision;
            case "request-seller-revision":
              return requestSellerRevision;
            case "final-approve":
              return finalApprove;
            case "final-reject":
              return finalReject;
            case "dispute-buyer-fault":
              return disputeBuyer;
            case "dispute-seller-fault":
              return disputeSeller;
            case "request-buyer-dispute-evidence":
              return requestBuyerDisputeEvidence;
          }
        })();
        return (
          <ActionDialog
            key={key}
            isOpen={isOpen}
            onClose={close}
            onConfirm={run}
            title={copy.title}
            description={copy.description}
            confirmLabel={copy.confirmLabel}
            confirmTone={tone}
            isLoading={mutation.isPending}
          />
        );
      })}

      {/* Book shipping dialog — fetches rates & picks a courier+service */}
      <ShippingRatesDialog
        returnId={data._id}
        isOpen={dialog === "book-shipping"}
        onClose={close}
        isBooking={bookShipping.isPending}
        onBook={(payload) =>
          bookShipping.mutate(payload, { onSuccess: close })
        }
      />

      {/* Approved items override dialog */}
      <ApprovedItemsDialog
        isOpen={dialog === "set-approved-items"}
        onClose={close}
        items={data.items}
        isLoading={setApprovedItems.isPending}
        onConfirm={(payload) =>
          setApprovedItems.mutate(payload, { onSuccess: close })
        }
      />

      {/* shipping-rates is surfaced as "book-shipping" because the dialog fetches
          rates internally. We don't have a separate read-only rates action. */}
    </>
  );
}
