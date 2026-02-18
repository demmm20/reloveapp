"use client";

import { useEffect, useState } from "react";
import VoucherTable from "../../components/voucher/VoucherTable";
import VoucherForm from "../../components/voucher/VoucherForm";
import type { VoucherDTO } from "../../types/voucher";
import { httpGet, httpPatch, httpPost, httpDelete } from "../../lib/http";
import Button from "../../components/ui/button/Button";

/** API → UI DTO */
function mapApiToDto(api: any): VoucherDTO {
  return {
    _id: api._id,
    code: api.code,
    description: api.description,
    // BE: 'percent' | 'flat' → FE: 'percentage' | 'fixed'
    discountType: api.type === "percent" ? "percentage" : "fixed",
    discountValue: api.value,
    minPurchase: api.minPurchase,
    maxUsagePerUser: api.maxUsagePerUser,
    scope: api.scope ?? "store",
    scopeRef: api.scopeRef ?? "",
    // if BE sends null/undefined, keep empty string for "no expiry"
    expiresAt: api.expiresAt ?? "",
    isReferral: api.isReferral ?? false,
    referralRewardReferrer: api.referralRewardReferrer,
    referralRewardReferee: api.referralRewardReferee,
  };
}

/** UI DTO → API payload */
function mapDtoToApi(dto: VoucherDTO) {
  return {
    code: dto.code,
    description: dto.description,
    // FE: 'percentage' | 'fixed' → BE: 'percent' | 'flat'
    type: dto.discountType === "percentage" ? "percent" : "flat",
    value: dto.discountValue,
    scope: dto.scope,
    scopeRef: dto.scopeRef || undefined, // if empty, let BE validation run
    minPurchase: dto.minPurchase,
    maxUsagePerUser: dto.maxUsagePerUser,
    // if "", don't send → Mongoose default null works
    expiresAt: dto.expiresAt ? dto.expiresAt : undefined,
    isReferral: dto.isReferral,
    referralRewardReferrer: dto.referralRewardReferrer,
    referralRewardReferee: dto.referralRewardReferee,
  };
}

export default function AdminVouchersPage() {
  const [vouchers, setVouchers] = useState<VoucherDTO[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState<VoucherDTO | null>(null);

  const fetchVouchers = async () => {
    setLoading(true);
    try {
      const res = await httpGet<any[]>("/vouchers");
      console.log("GET /vouchers response:", res);
      setVouchers((res || []).map(mapApiToDto));
    } catch (e) {
      console.error("Failed to fetch vouchers", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  const handleToggleSelectAll = () => {
    if (selectedIds.length === vouchers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(vouchers.map((v) => v._id!).filter(Boolean));
    }
  };

  const handleToggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateOrUpdate = async (payload: VoucherDTO) => {
    setSubmitting(true);
    try {
      const body = mapDtoToApi(payload);
      console.log("Saving voucher payload:", body);

      if (payload._id) {
        await httpPatch(`/vouchers/${payload._id}`, body);
      } else {
        await httpPost("/vouchers", body);
      }
      await fetchVouchers();
      setEditing(null);
    } catch (e) {
      console.error("Failed to save voucher", e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (voucher: VoucherDTO) => {
    if (!voucher._id) return;
    const ok = window.confirm(
      `Delete voucher "${voucher.code}"? This cannot be undone.`
    );
    if (!ok) return;

    try {
      await httpDelete(`/vouchers/${voucher._id}`);
      await fetchVouchers();
    } catch (e) {
      console.error("Failed to delete voucher", e);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">
            Voucher Management
          </h2>
          <Button size="sm" onClick={() => setEditing({} as VoucherDTO)}>
            New Voucher
          </Button>
        </div>

        <VoucherTable
          vouchers={vouchers}
          selectedIds={selectedIds}
          loading={loading}
          onToggleSelectAll={handleToggleSelectAll}
          onToggleRow={handleToggleRow}
          onEdit={(v) => setEditing(v)}
          onDelete={handleDelete}
        />
      </div>

      <div className="space-y-4">
        <VoucherForm
          initial={editing}
          onSubmit={handleCreateOrUpdate}
          onCancel={() => setEditing(null)}
          submitting={submitting}
        />
      </div>
    </div>
  );
}
