"use client";

import Image from "next/image";
import { useState } from "react";
import ReturnStatusBadge from "./ReturnStatusBadge";
import { MediaLightbox } from "./MediaLightbox";
import type {
  AddressSnapshot,
  ReturnEvidenceEntry,
  ReturnRequest,
  ReturnTimelineEntry,
  ShipmentSnapshot,
} from "../types";
import { RETURN_STATUS_META } from "../constants";
import { formatReturnDate, formatReturnCurrency } from "../utils";

const formatDate = formatReturnDate;
const formatCurrency = formatReturnCurrency;

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-white/[0.05] dark:bg-white/[0.03]">
      <h3 className="text-theme-sm font-semibold text-gray-800 dark:text-white/90">
        {title}
      </h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export function ReturnHeader({ data }: { data: ReturnRequest }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4 dark:border-white/[0.05] dark:bg-white/[0.03]">
      <div>
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">
            {data.returnNumber}
          </h2>
          <ReturnStatusBadge status={data.status} size="md" />
        </div>
        <p className="mt-0.5 text-theme-xs text-gray-400 dark:text-gray-500">
          {data._id}
        </p>
        <p className="mt-1 text-theme-xs text-gray-500 dark:text-gray-400">
          {RETURN_STATUS_META[data.status]?.description}
        </p>
      </div>
      <div className="text-right">
        <p className="text-theme-xs text-gray-500 dark:text-gray-400">
          Created
        </p>
        <p className="text-theme-sm text-gray-800 dark:text-white/90">
          {formatDate(data.createdAt)}
        </p>
      </div>
    </div>
  );
}

export function PartiesSection({ data }: { data: ReturnRequest }) {
  return (
    <SectionCard title="Parties & Order">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <p className="text-theme-xs text-gray-500">Order</p>
          <p className="text-theme-sm font-medium text-gray-800 dark:text-white/90">
            {data.order.orderNumber}
          </p>
          <p className="text-theme-xs text-gray-400">{data.order.orderId}</p>
        </div>
        <div>
          <p className="text-theme-xs text-gray-500">Buyer</p>
          <p className="text-theme-sm font-medium text-gray-800 dark:text-white/90">
            {data.buyer.name}
          </p>
          <p className="text-theme-xs text-gray-400">{data.buyer.userId}</p>
        </div>
        <div>
          <p className="text-theme-xs text-gray-500">Seller</p>
          <p className="text-theme-sm font-medium text-gray-800 dark:text-white/90">
            {data.seller.name}
          </p>
          <p className="text-theme-xs text-gray-400">{data.seller.sellerId}</p>
        </div>
      </div>
    </SectionCard>
  );
}

export function ClaimSection({ data }: { data: ReturnRequest }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const mediaItems = [
    ...data.claim.photos.map((url) => ({ type: "photo" as const, url })),
    ...data.claim.videos.map((url) => ({ type: "video" as const, url })),
  ];

  return (
    <SectionCard title="Buyer Claim">
      <div className="space-y-3">
        <div>
          <p className="text-theme-xs text-gray-500">Reason</p>
          <p className="text-theme-sm font-medium text-gray-800 dark:text-white/90">
            {data.claim.reason}
          </p>
        </div>
        <div>
          <p className="text-theme-xs text-gray-500">Description</p>
          <p className="whitespace-pre-wrap text-theme-sm text-gray-700 dark:text-gray-300">
            {data.claim.description || "—"}
          </p>
        </div>
        {mediaItems.length > 0 && (
          <div>
            <p className="text-theme-xs text-gray-500">Evidence</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {data.claim.photos.map((url, i) => (
                <button
                  key={url}
                  onClick={() => setLightboxIndex(i)}
                  className="relative block h-20 w-20 overflow-hidden rounded-lg border border-gray-200 dark:border-white/[0.05]"
                >
                  <Image
                    src={url}
                    alt={`claim photo ${i + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
              {data.claim.videos.map((url, i) => (
                <button
                  key={url}
                  onClick={() =>
                    setLightboxIndex(data.claim.photos.length + i)
                  }
                  className="flex h-20 w-20 items-center justify-center rounded-lg border border-gray-200 text-xs text-brand-500 dark:border-white/[0.05]"
                >
                  Video {i + 1}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {lightboxIndex !== null && (
        <MediaLightbox
          items={mediaItems}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </SectionCard>
  );
}

export function ItemsSection({ data }: { data: ReturnRequest }) {
  return (
    <SectionCard title="Items">
      <div className="space-y-3">
        {data.items.map((it) => (
          <div
            key={it.productId}
            className="flex items-center justify-between rounded-lg border border-gray-100 p-3 dark:border-white/[0.05]"
          >
            <div className="flex min-w-0 items-center gap-3">
              {it.image ? (
                <div className="relative h-12 w-12 shrink-0 rounded overflow-hidden">
                  <Image
                    src={it.image}
                    alt={it.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="h-12 w-12 rounded bg-gray-100 dark:bg-gray-800" />
              )}
              <div className="min-w-0">
                <p className="truncate text-theme-sm font-medium text-gray-800 dark:text-white/90">
                  {it.name}
                </p>
                <p className="text-theme-xs text-gray-500">
                  Ordered {it.originalQuantity} · Claim {it.returnQuantity}
                  {it.approvedQuantity != null
                    ? ` · Approved ${it.approvedQuantity}`
                    : ""}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-theme-sm font-medium text-gray-800 dark:text-white/90">
                {formatCurrency(it.unitPrice)}
              </p>
              <p className="text-theme-xs text-gray-400">
                Net {formatCurrency(it.unitNetAmount)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export function RefundSection({ data }: { data: ReturnRequest }) {
  const r = data.refundSummary;
  if (!r) return null;
  const currency = r.currency ?? "IDR";
  const row = (label: string, value: number | undefined, strong = false) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-theme-xs text-gray-500">{label}</span>
      <span
        className={
          strong
            ? "text-theme-sm font-semibold text-gray-800 dark:text-white/90"
            : "text-theme-sm text-gray-700 dark:text-gray-300"
        }
      >
        {formatCurrency(value, currency)}
      </span>
    </div>
  );
  return (
    <SectionCard title="Refund Summary">
      <div className="space-y-1">
        {row("Items refund", r.itemsRefund)}
        {row("Shipping refund", r.shippingRefund)}
        {row("Gateway refund", r.gatewayFeeRefund)}
        <div className="my-2 border-t border-gray-100 dark:border-white/[0.05]" />
        {row("Total refund", r.totalRefund, true)}
        {typeof r.sellerPenalty === "number" && r.sellerPenalty > 0 && (
          <div className="mt-2 flex items-center justify-between">
            <span className="text-theme-xs text-gray-500">Seller penalty</span>
            <span className="text-theme-sm text-error-500">
              {formatCurrency(r.sellerPenalty, currency)}
            </span>
          </div>
        )}
        {r.type && (
          <p className="mt-2 text-theme-xs text-gray-400">Type: {r.type}</p>
        )}
      </div>
    </SectionCard>
  );
}

export function AdminReviewSection({ data }: { data: ReturnRequest }) {
  if (!data.adminReview && !data.sellerResponse && !data.sellerDispute)
    return null;
  return (
    <SectionCard title="Review Metadata">
      <div className="space-y-3 text-theme-sm">
        {data.adminReview && (
          <div>
            <p className="text-theme-xs text-gray-500">Admin review</p>
            <p className="text-gray-800 dark:text-white/90">
              Fault party: {data.adminReview.faultParty ?? "—"}
            </p>
            <p className="text-theme-xs text-gray-400">
              {formatDate(data.adminReview.reviewedAt)}
            </p>
          </div>
        )}
        {data.sellerResponse && (
          <div>
            <p className="text-theme-xs text-gray-500">Seller response</p>
            <p className="text-gray-800 dark:text-white/90">
              Action: {data.sellerResponse.action}
              {data.sellerResponse.reason
                ? ` — ${data.sellerResponse.reason}`
                : ""}
            </p>
            <p className="text-theme-xs text-gray-400">
              {formatDate(data.sellerResponse.respondedAt)}
            </p>
          </div>
        )}
        {data.sellerDispute && (
          <div>
            <p className="text-theme-xs text-gray-500">Seller dispute</p>
            <p className="text-gray-800 dark:text-white/90">
              {data.sellerDispute.reason}
            </p>
            <p className="text-theme-xs text-gray-400">
              Fault claim: {data.sellerDispute.faultParty ?? "—"} ·{" "}
              {formatDate(data.sellerDispute.disputedAt)}
            </p>
          </div>
        )}
      </div>
    </SectionCard>
  );
}

function EvidenceEntryMedia({ entry }: { entry: ReturnEvidenceEntry }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const mediaItems = [
    ...entry.photos.map((url) => ({ type: "photo" as const, url })),
    ...entry.videos.map((url) => ({ type: "video" as const, url })),
  ];
  if (!mediaItems.length) return null;

  return (
    <>
      <div className="mt-2 flex flex-wrap gap-2">
        {entry.photos.map((url, i) => (
          <button
            key={url}
            onClick={() => setLightboxIndex(i)}
            className="relative h-16 w-16 overflow-hidden rounded-lg border border-gray-200 dark:border-white/[0.05]"
          >
            <Image
              src={url}
              alt={`evidence photo ${i + 1}`}
              fill
              sizes="64px"
              className="object-cover"
            />
          </button>
        ))}
        {entry.videos.map((url, i) => (
          <button
            key={url}
            onClick={() => setLightboxIndex(entry.photos.length + i)}
            className="flex h-16 w-16 items-center justify-center rounded-lg border border-gray-200 text-xs text-brand-500 dark:border-white/[0.05]"
          >
            Video {i + 1}
          </button>
        ))}
      </div>
      {lightboxIndex !== null && (
        <MediaLightbox
          items={mediaItems}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </>
  );
}

export function EvidenceHistorySection({
  entries,
}: {
  entries: ReturnEvidenceEntry[];
}) {
  if (!entries.length) return null;
  return (
    <SectionCard title="Evidence History">
      <div className="space-y-4">
        {entries.map((e) => (
          <div
            key={`${e.timestamp}-${e.context}`}
            className="rounded-lg border border-gray-100 p-3 dark:border-white/[0.05]"
          >
            <div className="flex items-center justify-between">
              <p className="text-theme-sm font-medium text-gray-800 dark:text-white/90">
                {e.context}
                {e.revisionNumber ? ` · rev ${e.revisionNumber}` : ""}
              </p>
              <p className="text-theme-xs text-gray-400">
                {e.actorRole} · {formatDate(e.timestamp)}
              </p>
            </div>
            {e.description && (
              <p className="mt-1 whitespace-pre-wrap text-theme-sm text-gray-600 dark:text-gray-400">
                {e.description}
              </p>
            )}
            <EvidenceEntryMedia entry={e} />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function AddressCard({
  label,
  addr,
}: {
  label: string;
  addr: AddressSnapshot;
}) {
  return (
    <div>
      <p className="text-theme-xs font-medium text-gray-500 dark:text-gray-400">
        {label}
      </p>
      <p className="mt-1 text-theme-sm text-gray-800 dark:text-white/90">
        {addr.recipientName ?? "—"}
      </p>
      <p className="text-theme-xs text-gray-500 dark:text-gray-400">
        {addr.fullAddress ?? "—"}
      </p>
      {addr.city && (
        <p className="text-theme-xs text-gray-400">
          {addr.city}, {addr.postalCode}
        </p>
      )}
    </div>
  );
}

export function ShippingSection({ data }: { data: ReturnRequest }) {
  const s = data.shipping;
  if (!s) return null;

  const shipment = s.shipment;
  const buyerAddr = s.buyerAddress;
  const sellerAddr = s.sellerAddress;
  const hasShipment = !!shipment?.trackingNumber;

  return (
    <SectionCard title="Return Shipping">
      <div className="space-y-4">
        {/* Addresses */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {buyerAddr && <AddressCard label="Pickup (Buyer)" addr={buyerAddr} />}
          {sellerAddr && (
            <AddressCard label="Destination (Seller)" addr={sellerAddr} />
          )}
        </div>

        {/* Shipment info */}
        {hasShipment ? (
          <div className="rounded-lg border border-gray-100 p-3 dark:border-white/[0.05]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-theme-xs text-gray-500 dark:text-gray-400">
                  Courier
                </p>
                <p className="text-theme-sm font-medium text-gray-800 dark:text-white/90">
                  {shipment?.courier ?? "—"}{" "}
                  <span className="font-normal text-gray-500">
                    {shipment?.service}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-theme-xs text-gray-500 dark:text-gray-400">
                  Tracking #
                </p>
                {shipment?.trackingUrl ? (
                  <a
                    href={shipment.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-theme-sm font-medium text-brand-500 hover:text-brand-600"
                  >
                    {shipment.trackingNumber}
                  </a>
                ) : (
                  <p className="text-theme-sm font-medium text-gray-800 dark:text-white/90">
                    {shipment?.trackingNumber}
                  </p>
                )}
              </div>
              {shipment?.estimatedDelivery && (
                <div>
                  <p className="text-theme-xs text-gray-500 dark:text-gray-400">
                    Est. Delivery
                  </p>
                  <p className="text-theme-sm text-gray-800 dark:text-white/90">
                    {shipment.estimatedDelivery}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-theme-sm text-gray-400 dark:text-gray-500">
            Shipment not yet booked.
          </p>
        )}
      </div>
    </SectionCard>
  );
}

export function TimelineSection({
  entries,
}: {
  entries: ReturnTimelineEntry[];
}) {
  if (!entries.length) return null;
  const sorted = [...entries].sort(
    (a, b) =>
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
  );
  return (
    <SectionCard title="Timeline">
      <ol className="relative space-y-4 border-l border-gray-200 pl-4 dark:border-white/[0.05]">
        {sorted.map((t) => (
          <li key={`${t.timestamp}-${t.status}`}>
            <div className="absolute -left-1.5 mt-1 h-3 w-3 rounded-full bg-brand-500" />
            <div className="flex flex-wrap items-center gap-2">
              <ReturnStatusBadge status={t.status} />
              <span className="text-theme-xs text-gray-400">
                {formatDate(t.timestamp)} · {t.actorRole}
              </span>
            </div>
            {t.message && (
              <p className="mt-1 text-theme-sm text-gray-700 dark:text-gray-300">
                {t.message}
              </p>
            )}
            {t.notes && (
              <p className="mt-1 text-theme-xs italic text-gray-500">
                internal: {t.notes}
              </p>
            )}
          </li>
        ))}
      </ol>
    </SectionCard>
  );
}

