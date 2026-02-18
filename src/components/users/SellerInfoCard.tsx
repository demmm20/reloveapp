// src/components/users/SellerInfoCard.tsx
import { useEffect, useState } from "react";
import { sellerAdminApi, type AdminRegistrationItem } from "../../lib/sellerAdminApi";
import Button from "../ui/button/Button";

type SellerInfo = {
  id: string;
  username: string | null;
  avatarUrl: string | null;
  city: string | null;
  sellerRegisteredAt: string | null;
  productCount: number;
  productSoldCount: number;
  hasVoucher: boolean;
  isCrownSeller: boolean;
  ratingCount: number;
  ratingSum: number;
  avgRating: number;
};

type SellerInfoCardProps = {
  userId: string;
  onActionComplete?: () => void;
};

const fmtDate = (value?: string | number | Date) => {
  if (value == null) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function SellerInfoCard({ userId, onActionComplete }: SellerInfoCardProps) {
  const [registration, setRegistration] = useState<AdminRegistrationItem | null>(null);
  const [sellerInfo, setSellerInfo] = useState<SellerInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // Try to fetch registration first
        let reg: AdminRegistrationItem | null = null;
        try {
          reg = await sellerAdminApi.getOne(userId);
          if (!cancelled) setRegistration(reg);
        } catch (regError: any) {
          // 404 is ok - user may not have started registration
          if (regError?.message?.includes("404")) {
            if (!cancelled) setRegistration(null);
          } else {
            throw regError;
          }
        }

        // If approved, fetch seller info
        if (reg?.status === "approved") {
          try {
            const info = await sellerAdminApi.getSellerInfo(userId);
            if (!cancelled) setSellerInfo(info);
          } catch (infoError: any) {
            // Seller info may not exist yet even if approved
            console.warn("Failed to fetch seller info:", infoError);
            if (!cancelled) setSellerInfo(null);
          }
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.message || "Failed to load seller information");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const handleApprove = async () => {
    if (!registration || registration.status !== "pending") return;
    if (!confirm("Are you sure you want to approve this seller registration?")) return;

    setActionLoading(true);
    try {
      await sellerAdminApi.approve(userId);
      alert("Seller registration approved successfully");
      onActionComplete?.();
      // Reload data
      const updated = await sellerAdminApi.getOne(userId);
      setRegistration(updated);
      if (updated.status === "approved") {
        const info = await sellerAdminApi.getSellerInfo(userId);
        setSellerInfo(info);
      }
    } catch (e: any) {
      alert(`Failed to approve: ${e?.message || "Unknown error"}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!registration || registration.status !== "pending") return;
    const reason = prompt("Enter rejection reason:");
    if (!reason?.trim()) return;

    setActionLoading(true);
    try {
      await sellerAdminApi.reject(userId, reason.trim());
      alert("Seller registration rejected");
      onActionComplete?.();
      // Reload data
      const updated = await sellerAdminApi.getOne(userId);
      setRegistration(updated);
    } catch (e: any) {
      alert(`Failed to reject: ${e?.message || "Unknown error"}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSuspend = async () => {
    if (!sellerInfo) return;
    const reason = prompt("Enter suspension reason:");
    if (!reason?.trim()) return;

    setActionLoading(true);
    try {
      await sellerAdminApi.suspendSeller(userId, reason.trim());
      alert("Seller suspended successfully");
      onActionComplete?.();
      // Reload data
      const updated = await sellerAdminApi.getSellerInfo(userId);
      setSellerInfo(updated);
    } catch (e: any) {
      alert(`Failed to suspend: ${e?.message || "Unknown error"}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnsuspend = async () => {
    if (!sellerInfo) return;
    if (!confirm("Are you sure you want to unsuspend this seller?")) return;

    setActionLoading(true);
    try {
      await sellerAdminApi.unsuspendSeller(userId);
      alert("Seller unsuspended successfully");
      onActionComplete?.();
      // Reload data
      const updated = await sellerAdminApi.getSellerInfo(userId);
      setSellerInfo(updated);
    } catch (e: any) {
      alert(`Failed to unsuspend: ${e?.message || "Unknown error"}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevokeAccess = async () => {
    if (!sellerInfo) return;
    const reason = prompt("Enter reason for revoking seller access:");
    if (!reason?.trim()) return;
    if (!confirm("This will remove seller role and mark registration as rejected. Continue?")) return;

    setActionLoading(true);
    try {
      await sellerAdminApi.revokeSellerAccess(userId, reason.trim());
      alert("Seller access revoked successfully");
      onActionComplete?.();
      // Reload data
      const updated = await sellerAdminApi.getOne(userId);
      setRegistration(updated);
      setSellerInfo(null);
    } catch (e: any) {
      alert(`Failed to revoke access: ${e?.message || "Unknown error"}`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
          Seller Information
        </h4>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Loading seller information…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
          Seller Information
        </h4>
        <div className="text-sm text-red-600 dark:text-red-400">{error}</div>
      </div>
    );
  }

  // Case 1: No registration at all
  if (!registration) {
    return (
      <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
        <h4 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
          Seller Information
        </h4>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          This user has not started seller registration yet.
        </div>
      </div>
    );
  }

  // Case 2: Has registration (draft/pending/rejected/approved)
  const status = registration.status;
  const statusColors = {
    draft: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-200",
    approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200",
    rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-200",
  };

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Seller Information
        </h4>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${statusColors[status]}`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {status.toUpperCase()}
        </span>
      </div>

      {/* Registration Info */}
      <div className="grid grid-cols-1 gap-4 mb-6 lg:grid-cols-2">
        <InfoItem
          label="Registration ID"
          value={registration._id}
          className="lg:col-span-2"
        />
        <InfoItem
          label="Registration Date"
          value={fmtDate(registration.createdAt)}
        />
        <InfoItem
          label="Email"
          value={registration.userEmail || "—"}
        />
        <InfoItem
          label="NIK"
          value={registration.personalData?.nik || registration.personalData?.raw?.NIK || "—"}
        />
        <InfoItem
          label="Full Name"
          value={registration.personalData?.fullName || registration.personalData?.raw?.Nama || "—"}
        />
        <InfoItem
          label="Gender"
          value={registration.personalData?.gender || registration.personalData?.raw?.["Jenis Kelamin"] || "—"}
        />
        <InfoItem
          label="Place of Birth"
          value={registration.personalData?.placeOfBirth || "—"}
        />
        <InfoItem
          label="Date of Birth"
          value={registration.personalData?.dateOfBirth ? fmtDate(registration.personalData.dateOfBirth) : (registration.personalData?.raw?.["Tempat/Tgl Lahir"] || "—")}
        />
        <InfoItem
          label="RT/RW"
          value={registration.personalData?.raw?.["RT/RW"] || "—"}
        />
        <InfoItem
          label="Kelurahan/Desa"
          value={registration.personalData?.raw?.["Kel/Desa"] || "—"}
        />
        <InfoItem
          label="Kecamatan"
          value={registration.personalData?.raw?.Kecamatan || "—"}
        />
        <InfoItem
          label="Kabupaten/Kota"
          value={registration.personalData?.raw?.["Kabupaten/Kota"] || "—"}
        />
        <InfoItem
          label="Provinsi"
          value={registration.personalData?.raw?.Provinsi || "—"}
        />
        <InfoItem
          label="Postal Code"
          value={registration.personalData?.raw?.postalCode || "—"}
        />
        <InfoItem
          label="Address"
          value={registration.personalData?.address || registration.personalData?.raw?.Alamat || "—"}
          className="lg:col-span-2"
        />
        <InfoItem
          label="Religion"
          value={registration.personalData?.raw?.Agama || "—"}
        />
        <InfoItem
          label="Marital Status"
          value={registration.personalData?.raw?.["Status Perkawinan"] || "—"}
        />
        <InfoItem
          label="Occupation"
          value={registration.personalData?.raw?.Pekerjaan || "—"}
        />
        <InfoItem
          label="Nationality"
          value={registration.personalData?.raw?.Kewarganegaraan || "—"}
        />
        <InfoItem
          label="Valid Until"
          value={registration.personalData?.raw?.["Berlaku Hingga"] || "—"}
        />
        <InfoItem
          label="Retry Count"
          value={String(registration.retryCount)}
        />
      </div>

      {/* Document Upload Status */}
      <div className="grid grid-cols-2 gap-4 p-4 mb-6 border border-gray-200 rounded-lg dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/20">
        <InfoItem
          label="KTP Uploaded"
          value={registration.ktp.uploaded ? "✓ Yes" : "✗ No"}
        />
        <InfoItem
          label="Selfie Uploaded"
          value={registration.selfie.uploaded ? "✓ Yes" : "✗ No"}
        />
        {registration.nextRetryAt && (
          <InfoItem
            label="Next Retry At"
            value={fmtDate(registration.nextRetryAt)}
            className="col-span-2"
          />
        )}
      </div>

      {/* Review Info (if reviewed) */}
      {registration.review.reviewedAt && (
        <div className="p-4 mb-6 border border-gray-200 rounded-lg dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/20">
          <h5 className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Review Information
          </h5>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <InfoItem
              label="Reviewed At"
              value={fmtDate(registration.review.reviewedAt)}
            />
            <InfoItem
              label="Reviewed By"
              value={registration.review.reviewedBy || "—"}
            />
            {registration.review.rejectionReason && (
              <InfoItem
                label="Rejection Reason"
                value={registration.review.rejectionReason}
                className="lg:col-span-2"
              />
            )}
          </div>
        </div>
      )}

      {/* Seller Stats (if approved) */}
      {status === "approved" && sellerInfo && (
        <div className="p-4 mb-6 border border-emerald-200 rounded-lg dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10">
          <h5 className="mb-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
            Seller Statistics
          </h5>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {sellerInfo.productCount}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Products</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {sellerInfo.productSoldCount}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Sold</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {sellerInfo.avgRating.toFixed(1)}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">
                Avg Rating ({sellerInfo.ratingCount})
              </div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                {sellerInfo.isCrownSeller && (
                  <span className="text-lg" title="Crown Seller">
                    👑
                  </span>
                )}
                {sellerInfo.hasVoucher && (
                  <span className="text-lg" title="Has Voucher">
                    🎟️
                  </span>
                )}
                {!sellerInfo.isCrownSeller && !sellerInfo.hasVoucher && (
                  <span className="text-gray-400">—</span>
                )}
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Badges</div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        {status === "pending" && (
          <>
            <Button
              size="sm"
              variant="primary"
              onClick={handleApprove}
              disabled={actionLoading}
            >
              {actionLoading ? "Processing..." : "Approve"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="!bg-red-50 !text-red-700 !ring-red-300 hover:!bg-red-100 dark:!bg-red-900/20 dark:!text-red-300 dark:!ring-red-800"
              onClick={handleReject}
              disabled={actionLoading}
            >
              {actionLoading ? "Processing..." : "Reject"}
            </Button>
          </>
        )}
        
        {status === "approved" && sellerInfo && (
          <>
            <Button
              size="sm"
              variant="outline"
              className="!bg-yellow-50 !text-yellow-700 !ring-yellow-300 hover:!bg-yellow-100 dark:!bg-yellow-900/20 dark:!text-yellow-300 dark:!ring-yellow-800"
              onClick={handleSuspend}
              disabled={actionLoading}
            >
              {actionLoading ? "Processing..." : "Suspend Seller"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="!bg-red-50 !text-red-700 !ring-red-300 hover:!bg-red-100 dark:!bg-red-900/20 dark:!text-red-300 dark:!ring-red-800"
              onClick={handleRevokeAccess}
              disabled={actionLoading}
            >
              {actionLoading ? "Processing..." : "Revoke Seller Access"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleUnsuspend}
              disabled={actionLoading}
            >
              {actionLoading ? "Processing..." : "Unsuspend"}
            </Button>
          </>
        )}

        {registration.ktp.uploaded && (
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              try {
                const { url } = await sellerAdminApi.getDocumentUrl(userId, "ktp");
                window.open(url, "_blank");
              } catch (e: any) {
                alert(`Failed to load KTP: ${e?.message || "Unknown error"}`);
              }
            }}
          >
            View KTP
          </Button>
        )}

        {registration.selfie.uploaded && (
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              try {
                const { url } = await sellerAdminApi.getDocumentUrl(userId, "selfie");
                window.open(url, "_blank");
              } catch (e: any) {
                alert(`Failed to load Selfie: ${e?.message || "Unknown error"}`);
              }
            }}
          >
            View Selfie
          </Button>
        )}
      </div>
    </div>
  );
}

/* Small helper for info grid */
function InfoItem({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="mb-1.5 text-xs leading-normal text-gray-500 dark:text-gray-400">
        {label}
      </p>
      <p className="text-sm font-medium text-gray-800 dark:text-white/90 break-words">
        {value}
      </p>
    </div>
  );
}
