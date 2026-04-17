"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Button from "@/components/ui/button/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useReturnShippingRates } from "../hooks/useReturns";
import type { ShippingRateOption } from "../types";

interface Props {
  returnId: string;
  isOpen: boolean;
  onClose: () => void;
  onBook: (payload: { courier: string; service: string }) => void;
  isBooking?: boolean;
}

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

export default function ShippingRatesDialog({
  returnId,
  isOpen,
  onClose,
  onBook,
  isBooking,
}: Props) {
  const { data, isLoading, error } = useReturnShippingRates(returnId, isOpen);
  const [selected, setSelected] = useState<ShippingRateOption | null>(null);

  const handleClose = () => {
    if (isBooking) return;
    setSelected(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className="max-w-[720px] p-6 lg:p-8"
    >
      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Book Return Shipping
      </h4>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
        Pilih kurir + service untuk pengembalian barang dari buyer ke seller.
        Sistem akan generate resi otomatis.
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 dark:border-white/[0.05]">
        {isLoading && (
          <div className="px-5 py-6 text-center text-sm text-gray-500">
            Loading rates…
          </div>
        )}
        {error && (
          <div className="px-5 py-6 text-center text-sm text-error-500">
            Gagal memuat shipping rates.
          </div>
        )}
        {!isLoading && data && data.length === 0 && (
          <div className="px-5 py-6 text-center text-sm text-gray-500">
            Tidak ada shipping rate yang tersedia.
          </div>
        )}
        {!isLoading && data && data.length > 0 && (
          <div className="max-h-80 overflow-y-auto">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
                <TableRow>
                  {["", "Courier", "Service", "ETD", "Price"].map((h) => (
                    <TableCell
                      key={h}
                      isHeader
                      className="px-4 py-2 text-theme-xs font-medium text-gray-500 text-start"
                    >
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {data.map((r: ShippingRateOption, idx: number) => {
                  const isSelected =
                    selected?.courier === r.courier &&
                    selected?.service === r.service;
                  return (
                    <TableRow
                      key={`${r.courier}-${r.service}-${idx}`}
                      className={
                        isSelected
                          ? "bg-brand-50 dark:bg-brand-500/10 cursor-pointer"
                          : "cursor-pointer hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                      }
                    >
                      <TableCell className="px-4 py-3">
                        <input
                          type="radio"
                          name="rate"
                          checked={isSelected}
                          onChange={() => setSelected(r)}
                        />
                      </TableCell>
                      <TableCell className="px-4 py-3 text-theme-sm text-gray-800 dark:text-white/90">
                        {r.courier}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-theme-sm text-gray-500">
                        {r.service}
                        {r.description ? (
                          <span className="block text-xs text-gray-400">
                            {r.description}
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-theme-sm text-gray-500">
                        {r.etd ?? "—"}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-theme-sm text-gray-800 dark:text-white/90">
                        {formatCurrency(r.price)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={handleClose} disabled={isBooking}>
          Cancel
        </Button>
        <Button
          onClick={() =>
            selected &&
            onBook({ courier: selected.courier, service: selected.service })
          }
          disabled={!selected || isBooking}
        >
          {isBooking ? "Booking…" : "Book Shipping"}
        </Button>
      </div>
    </Modal>
  );
}
