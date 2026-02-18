"use client";

import { useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Checkbox from "../form/input/Checkbox";
import Badge from "../ui/badge/Badge";
import { TrashBinIcon } from "../../icons";
import type { VoucherDTO } from "../../types/voucher";

type Props = {
  vouchers: VoucherDTO[];
  selectedIds: string[];
  loading?: boolean;
  onToggleSelectAll: () => void;
  onToggleRow: (id: string) => void;
  onEdit: (voucher: VoucherDTO) => void;
  onDelete: (voucher: VoucherDTO) => void;
};

export default function VoucherTable({
  vouchers,
  selectedIds,
  loading,
  onToggleSelectAll,
  onToggleRow,
  onEdit,
  onDelete,
}: Props) {
  const allSelected = useMemo(
    () =>
      vouchers.length > 0 &&
      vouchers.every((v) => v._id && selectedIds.includes(v._id)),
    [vouchers, selectedIds]
  );

  const now = new Date();

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white pt-4 dark:border-white/[0.05] dark:bg-white/[0.03]">
      <div className="flex flex-col gap-4 px-6 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Vouchers
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {loading
              ? "Loading…"
              : `${vouchers.length} voucher${
                  vouchers.length === 1 ? "" : "s"
                } loaded`}
          </p>
        </div>
      </div>

      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="px-6 py-3.5 border-t border-gray-100 border-y bg-gray-50 dark:border-white/[0.05] dark:bg-gray-900">
            <TableRow>
              <TableCell className="px-6 py-3 font-medium text-gray-500 sm:px-6 text-theme-xs dark:text-gray-400 text-start">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={allSelected}
                    onChange={onToggleSelectAll}
                  />
                  <span className="font-medium text-gray-500 text-theme-xs dark:text-gray-400">
                    Code
                  </span>
                </div>
              </TableCell>
              <TableCell className="px-6 py-3 font-medium text-gray-500 sm:px-6 text-theme-xs dark:text-gray-400 text-start">
                Description
              </TableCell>
              <TableCell className="px-6 py-3 font-medium text-gray-500 sm:px-6 text-theme-xs dark:text-gray-400 text-start">
                Discount
              </TableCell>
              <TableCell className="px-6 py-3 font-medium text-gray-500 sm:px-6 text-theme-xs dark:text-gray-400 text-start">
                Min Purchase
              </TableCell>
              <TableCell className="px-6 py-3 font-medium text-gray-500 sm:px-6 text-theme-xs dark:text-gray-400 text-start">
                Max/User
              </TableCell>
              <TableCell className="px-6 py-3 font-medium text-gray-500 sm:px-6 text-theme-xs dark:text-gray-400 text-start">
                Scope
              </TableCell>
              <TableCell className="px-6 py-3 font-medium text-gray-500 sm:px-6 text-theme-xs dark:text-gray-400 text-start">
                Expiry
              </TableCell>
              <TableCell className="px-6 py-3 font-medium text-gray-500 sm:px-6 text-theme-xs dark:text-gray-400 text-start">
                Status
              </TableCell>
              <TableCell className="px-6 py-3 font-medium text-gray-500 sm:px-6 text-theme-xs dark:text-gray-400 text-start">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody>
            {!loading && vouchers.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="px-6 py-6 text-center text-sm text-gray-500 dark:text-gray-400"
                >
                  No vouchers found.
                </TableCell>
              </TableRow>
            )}

            {vouchers.map((v) => {
              const id = v._id || "";
              const selected = !!id && selectedIds.includes(id);

              const isExpired =
                v.expiresAt && new Date(v.expiresAt).getTime() < now.getTime();

              const discountLabel =
                v.discountType === "percentage"
                  ? `${v.discountValue ?? 0}%`
                  : v.discountValue != null
                  ? `${v.discountValue}`
                  : "—";

              const minPurchaseLabel =
                v.minPurchase != null ? v.minPurchase.toLocaleString() : "—";

              const maxUsageLabel =
                v.maxUsagePerUser != null
                  ? String(v.maxUsagePerUser)
                  : "Unlimited";

              const scopeLabel = v.scopeRef || "Global";

              const expiryLabel = v.expiresAt
                ? new Date(v.expiresAt).toLocaleDateString()
                : "No expiry";

              return (
                <TableRow key={id || v.code}>
                  <TableCell className="px-4 sm:px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={selected}
                        onChange={() => id && onToggleRow(id)}
                      />
                      <div>
                        <span className="block font-medium text-gray-700 text-theme-sm dark:text-gray-400">
                          {v.code}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="px-4 sm:px-6 py-3.5 max-w-xs">
                    <p className="text-gray-700 text-theme-sm dark:text-gray-400 line-clamp-2">
                      {v.description || "—"}
                    </p>
                  </TableCell>

                  <TableCell className="px-4 sm:px-6 py-3.5">
                    <p className="text-gray-700 text-theme-sm dark:text-gray-400">
                      {discountLabel}
                    </p>
                  </TableCell>

                  <TableCell className="px-4 sm:px-6 py-3.5">
                    <p className="text-gray-700 text-theme-sm dark:text-gray-400">
                      {minPurchaseLabel}
                    </p>
                  </TableCell>

                  <TableCell className="px-4 sm:px-6 py-3.5">
                    <p className="text-gray-700 text-theme-sm dark:text-gray-400">
                      {maxUsageLabel}
                    </p>
                  </TableCell>

                  <TableCell className="px-4 sm:px-6 py-3.5">
                    <p className="text-gray-700 text-theme-sm dark:text-gray-400">
                      {scopeLabel}
                    </p>
                  </TableCell>

                  <TableCell className="px-4 sm:px-6 py-3.5">
                    <p className="text-gray-700 text-theme-sm dark:text-gray-400">
                      {expiryLabel}
                    </p>
                  </TableCell>

                  <TableCell className="px-4 sm:px-6 py-3.5">
                    <Badge
                      variant="light"
                      color={isExpired ? "error" : "success"}
                      size="sm"
                    >
                      {isExpired ? "Expired" : "Active"}
                    </Badge>
                  </TableCell>

                  <TableCell className="px-4 sm:px-6 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="text-xs text-brand-600 hover:underline dark:text-brand-400"
                        onClick={() => onEdit(v)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(v)}
                        className="inline-flex items-center justify-center"
                      >
                        <TrashBinIcon className="text-gray-700 cursor-pointer size-5 hover:text-error-500 dark:text-gray-400 dark:hover:text-error-500" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
