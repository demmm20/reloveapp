// /src/components/seller/RegistrationDetailPane.tsx
import { useEffect, useState } from "react";
import ComponentCard from "../common/ComponentCard";
import Button from "../ui/button/Button";
import TextArea from "../form/input/TextArea";
import {
  sellerAdminApi,
  type AdminRegistrationItem,
} from "../../lib/sellerAdminApi";
import { Modal } from "../ui/modal";

type Props = {
  id: string | null;
  onInfo: (t: string, d?: string) => void;
  onError: (t: string, d?: string) => void;
};

export default function RegistrationDetailPane({ id, onInfo, onError }: Props) {
  const [loading, setLoading] = useState(false);
  const [item, setItem] = useState<AdminRegistrationItem | null>(null);
  const [note, setNote] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [ktpUrl, setKtpUrl] = useState<string | null>(null);
  const [ktpLoading, setKtpLoading] = useState(false);
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null);
  const [selfieLoading, setSelfieLoading] = useState(false);

  // --- Load registration detail when id changes ---
  useEffect(() => {
    if (!id) {
      setItem(null);
      setNote("");
      setKtpUrl(null);
      setSelfieUrl(null);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        const reg = await sellerAdminApi.getOne(id);
        if (cancelled) return;

        setItem(reg);
        setNote(reg.review.rejectionReason ?? "");
      } catch (err: any) {
        if (cancelled) return;
        const msg =
          err?.response?.data?.message ?? "Failed to load registration";
        const friendly = Array.isArray(msg) ? msg.join(", ") : String(msg);
        onError("Load failed", friendly);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, onError]);

  // --- Load signed KTP URL whenever item changes & KTP exists ---
  useEffect(() => {
    if (!id || !item?.ktp.uploaded) {
      setKtpUrl(null);
      return;
    }

    console.log("Loading KTP URL for user:", id, "uploaded:", item.ktp.uploaded);
    let cancelled = false;

    (async () => {
      try {
        setKtpLoading(true);
        const response = await sellerAdminApi.getDocumentRawUrl(id, "ktp");
        console.log("KTP URL response:", response);
        console.log("KTP URL received:", response.url);
        if (!cancelled) setKtpUrl(response.url);
      } catch (err: any) {
        console.error("KTP URL error:", err);
        console.error("Error details:", err?.response?.data);
        if (!cancelled) {
          setKtpUrl(null);
          const msg =
            err?.response?.data?.message ?? err?.message ?? "Failed to load KTP image";
          const friendly = Array.isArray(msg) ? msg.join(", ") : String(msg);
          onError("KTP error", friendly);
        }
      } finally {
        if (!cancelled) setKtpLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, item?.ktp.uploaded, onError]);

  // --- Load signed Selfie URL whenever item changes & Selfie exists ---
  useEffect(() => {
    if (!id || !item?.selfie.uploaded) {
      setSelfieUrl(null);
      return;
    }

    console.log("Loading Selfie URL for user:", id, "uploaded:", item.selfie.uploaded);
    let cancelled = false;

    (async () => {
      try {
        setSelfieLoading(true);
        const response = await sellerAdminApi.getDocumentRawUrl(id, "selfie");
        console.log("Selfie URL response:", response);
        console.log("Selfie URL received:", response.url);
        if (!cancelled) setSelfieUrl(response.url);
      } catch (err: any) {
        console.error("Selfie URL error:", err);
        console.error("Error details:", err?.response?.data);
        if (!cancelled) {
          setSelfieUrl(null);
          const msg =
            err?.response?.data?.message ?? err?.message ?? "Failed to load selfie image";
          const friendly = Array.isArray(msg) ? msg.join(", ") : String(msg);
          onError("Selfie error", friendly);
        }
      } finally {
        if (!cancelled) setSelfieLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, item?.selfie.uploaded, onError]);

  // --- Save review note only ---
  async function handleSaveNote() {
    if (!item) return;
    try {
      setLoading(true);
      const updated = await sellerAdminApi.updateNote(item._id, note.trim());
      setItem(updated);
      onInfo("Review note saved");
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Failed to save review note";
      const friendly = Array.isArray(msg) ? msg.join(", ") : String(msg);
      onError("Save failed", friendly);
    } finally {
      setLoading(false);
    }
  }

  // --- Approve registration ---
  async function handleApprove() {
    if (!item) return;
    try {
      setLoading(true);
      const updated = await sellerAdminApi.approve(item._id);
      setItem(updated);
      onInfo("Seller approved");
    } catch (err: any) {
      const friendly = String(err?.message || "Failed to approve registration");
      onError("Approve failed", friendly);
    } finally {
      setLoading(false);
    }
  }

  // --- Confirm reject from modal ---
  async function handleConfirmReject() {
    if (!item) return;
    try {
      setLoading(true);
      const updated = await sellerAdminApi.reject(item._id, reason.trim());
      setItem(updated);
      setRejectOpen(false);
      setReason("");
      onInfo("Registration rejected");
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ?? "Failed to reject registration";
      const friendly = Array.isArray(msg) ? msg.join(", ") : String(msg);
      onError("Reject failed", friendly);
    } finally {
      setLoading(false);
    }
  }

  if (!id) {
    return (
      <ComponentCard title="Registration details">
        <p className="text-gray-500">Select a registration from the list.</p>
      </ComponentCard>
    );
  }

  if (!item) {
    return (
      <ComponentCard title="Registration details">
        <p className="text-gray-500">
          {loading ? "Loading registration..." : "No data found"}
        </p>
      </ComponentCard>
    );
  }

  return (
    <>
      <ComponentCard title="Registration details">
        {/* Status Badge */}
        <div className="mb-4">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              item.status === "approved"
                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                : item.status === "rejected"
                ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                : item.status === "pending"
                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
            }`}
          >
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </span>
        </div>

        {/* Document Images - Side by Side */}
        <div className="mb-6">
          <div className="font-semibold mb-3 text-gray-800 dark:text-white">
            Documents
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
            {/* KTP preview */}
            <div>
              <div className="text-sm font-medium mb-2 text-gray-600 dark:text-gray-400">
                KTP
              </div>
              {!item.ktp.uploaded && (
                <p className="text-gray-500 text-sm">No KTP uploaded.</p>
              )}
              {item.ktp.uploaded && ktpLoading && (
                <p className="text-gray-500 text-sm">Loading KTP image...</p>
              )}
              {item.ktp.uploaded && !ktpLoading && !ktpUrl && (
                <p className="text-red-500 text-sm">Failed to load KTP image.</p>
              )}
              {item.ktp.uploaded && ktpUrl && (
                <div className="w-full max-w-sm">
                  <img
                    src={ktpUrl}
                    alt="KTP"
                    className="w-full h-auto rounded border border-gray-200 dark:border-gray-700 object-contain"
                    onError={(e) => {
                      console.error("KTP image failed to load:", ktpUrl);
                      e.currentTarget.style.display = "none";
                    }}
                    onLoad={() => console.log("KTP image loaded successfully")}
                  />
                </div>
              )}
            </div>

            {/* Selfie preview */}
            <div>
              <div className="text-sm font-medium mb-2 text-gray-600 dark:text-gray-400">
                Selfie
              </div>
              {!item.selfie.uploaded && (
                <p className="text-gray-500 text-sm">No selfie uploaded.</p>
              )}
              {item.selfie.uploaded && selfieLoading && (
                <p className="text-gray-500 text-sm">Loading selfie image...</p>
              )}
              {item.selfie.uploaded && !selfieLoading && !selfieUrl && (
                <p className="text-red-500 text-sm">Failed to load selfie image.</p>
              )}
              {item.selfie.uploaded && selfieUrl && (
                <div className="w-full max-w-sm">
                  <img
                    src={selfieUrl}
                    alt="Selfie"
                    className="w-full h-auto rounded border border-gray-200 dark:border-gray-700 object-contain"
                    onError={(e) => {
                      console.error("Selfie image failed to load:", selfieUrl);
                      e.currentTarget.style.display = "none";
                    }}
                    onLoad={() => console.log("Selfie image loaded successfully")}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Personal Data from KTP OCR */}
        {item.personalData && (
          <div className="mb-6">
            <div className="font-semibold mb-3 text-gray-800 dark:text-white">
              Personal Information
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              {item.personalData.raw?.NIK && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">NIK:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw.NIK}
                  </p>
                </div>
              )}
              {item.personalData.raw?.Nama && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Full Name:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw.Nama}
                  </p>
                </div>
              )}
              {item.personalData.raw?.["Tempat/Tgl Lahir"] && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">
                    Place/Date of Birth:
                  </span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw["Tempat/Tgl Lahir"]}
                  </p>
                </div>
              )}
              {item.personalData.raw?.["Jenis Kelamin"] && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Gender:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw["Jenis Kelamin"]}
                  </p>
                </div>
              )}
              {item.personalData.raw?.Alamat && (
                <div className="md:col-span-2">
                  <span className="text-gray-500 dark:text-gray-400">Address:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw.Alamat}
                  </p>
                </div>
              )}
              {item.personalData.raw?.["RT/RW"] && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">RT/RW:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw["RT/RW"]}
                  </p>
                </div>
              )}
              {item.personalData.raw?.["Kel/Desa"] && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Village:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw["Kel/Desa"]}
                  </p>
                </div>
              )}
              {item.personalData.raw?.Kecamatan && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">District:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw.Kecamatan}
                  </p>
                </div>
              )}
              {item.personalData.raw?.["Kabupaten/Kota"] && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">City:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw["Kabupaten/Kota"]}
                  </p>
                </div>
              )}
              {item.personalData.raw?.Provinsi && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Province:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw.Provinsi}
                  </p>
                </div>
              )}
              {item.personalData.raw?.postalCode && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Postal Code:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw.postalCode}
                  </p>
                </div>
              )}
              {item.personalData.raw?.Agama && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Religion:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw.Agama}
                  </p>
                </div>
              )}
              {item.personalData.raw?.["Status Perkawinan"] && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">
                    Marital Status:
                  </span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw["Status Perkawinan"]}
                  </p>
                </div>
              )}
              {item.personalData.raw?.Pekerjaan && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">Occupation:</span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw.Pekerjaan}
                  </p>
                </div>
              )}
              {item.personalData.raw?.Kewarganegaraan && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">
                    Nationality:
                  </span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw.Kewarganegaraan}
                  </p>
                </div>
              )}
              {item.personalData.raw?.["Berlaku Hingga"] && (
                <div>
                  <span className="text-gray-500 dark:text-gray-400">
                    Valid Until:
                  </span>
                  <p className="font-medium text-gray-800 dark:text-white">
                    {item.personalData.raw["Berlaku Hingga"]}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Document Upload Status */}
        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
          <div className="font-semibold mb-2 text-gray-800 dark:text-white">
            Document Status
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">KTP Document:</span>
              <span
                className={`font-medium ${
                  item.ktp.uploaded
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {item.ktp.uploaded ? "✓ Uploaded" : "✗ Not Uploaded"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">Selfie:</span>
              <span
                className={`font-medium ${
                  item.selfie.uploaded
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {item.selfie.uploaded ? "✓ Uploaded" : "✗ Not Uploaded"}
              </span>
            </div>
            {item.retryCount > 0 && (
              <div className="text-gray-600 dark:text-gray-400">
                Retry Count: {item.retryCount}/3
              </div>
            )}
            {item.nextRetryAt && (
              <div className="text-gray-600 dark:text-gray-400">
                Next Retry: {new Date(item.nextRetryAt).toLocaleString()}
              </div>
            )}
          </div>
        </div>

        {/* Review note */}
        <div className="mb-4">
          <div className="font-semibold mb-2 text-gray-800 dark:text-white">
            Review note
          </div>
          <TextArea
            value={note}
            onChange={(value: string) => setNote(value)}
            rows={4}
          />
          <div className="mt-2 flex gap-2">
            <Button onClick={handleSaveNote} disabled={loading}>
              Save note
            </Button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4">
          <Button
            onClick={handleApprove}
            disabled={loading || item.status !== "pending"}
          >
            Approve
          </Button>
          <Button
            variant="outline"
            onClick={() => setRejectOpen(true)}
            disabled={loading || item.status !== "pending"}
          >
            Reject
          </Button>
        </div>
      </ComponentCard>

      {/* Reject modal */}
      <Modal isOpen={rejectOpen} onClose={() => setRejectOpen(false)}>
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Please enter the rejection reason. The user will see this in their
            app.
          </p>
          <TextArea
            value={reason}
            onChange={(value: string) => setReason(value)}
            rows={4}
          />
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setRejectOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmReject}
              disabled={loading || !reason.trim()}
            >
              Confirm reject
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
