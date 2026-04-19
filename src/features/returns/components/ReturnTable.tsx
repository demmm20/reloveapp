"use client";

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import ReturnStatusBadge from "./ReturnStatusBadge";
import type { ReturnRequest } from "../types";
import { formatReturnDate, formatReturnCurrency } from "../utils";

const COLUMN_COUNT = 10;

interface Props {
  items: ReturnRequest[];
  isLoading?: boolean;
}

export default function ReturnTable({ items, isLoading }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="border-b border-gray-100 dark:border-white/[0.05]">
            <TableRow>
              {["Return #", "Order", "Buyer", "Seller", "Reason", "Refund", "Status", "Created", "Updated"].map((h) => (
                <TableCell
                  key={h}
                  isHeader
                  className="px-5 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400"
                >
                  {h}
                </TableCell>
              ))}
              <TableCell isHeader className="px-4 py-3">{" "}</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
            {isLoading && (
              <TableRow>
                <td
                  colSpan={COLUMN_COUNT}
                  className="px-5 py-8 text-center text-gray-500 text-theme-sm"
                >
                  Loading…
                </td>
              </TableRow>
            )}
            {!isLoading && items.length === 0 && (
              <TableRow>
                <td
                  colSpan={COLUMN_COUNT}
                  className="px-5 py-8 text-center text-gray-500 text-theme-sm"
                >
                  No return requests found.
                </td>
              </TableRow>
            )}
            {!isLoading && items.map((r) => (
              <TableRow key={r._id}>
                <TableCell className="px-5 py-4 text-start text-theme-sm text-gray-800 dark:text-white/90">
                  <span className="font-medium">{r.returnNumber}</span>
                </TableCell>
                <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                  {r.order.orderNumber}
                </TableCell>
                <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                  {r.buyer.name}
                </TableCell>
                <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                  {r.seller.name}
                </TableCell>
                <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400">
                  {r.claim.reason}
                </TableCell>
                <TableCell className="px-4 py-3 text-gray-800 text-start text-theme-sm dark:text-white/90">
                  {formatReturnCurrency(
                    r.refundSummary?.totalRefund,
                    r.refundSummary?.currency ?? "IDR",
                  )}
                </TableCell>
                <TableCell className="px-4 py-3 text-start text-theme-sm">
                  <ReturnStatusBadge status={r.status} />
                </TableCell>
                <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  {formatReturnDate(r.createdAt)}
                </TableCell>
                <TableCell className="px-4 py-3 text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  {formatReturnDate(r.updatedAt)}
                </TableCell>
                <TableCell className="px-4 py-3 text-start text-theme-sm">
                  <Link
                    href={`/returns/${r._id}`}
                    className="text-brand-500 hover:text-brand-600 font-medium"
                  >
                    View
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
