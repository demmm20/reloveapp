// src/components/users/ViewUserModal.tsx
import { useEffect, useState } from "react";
import { Modal } from "../../ui/modal";
import Button from "../../ui/button/Button";
import {
  getAdminUserByIdOrUsername,
  deleteUserById,
  type AdminUser,
} from "../../../lib/usersApi";

type Props = {
  isOpen: boolean;
  userId: string | null; // can be ObjectId or username
  onClose: () => void;
  onDeleted?: (id: string) => void;
};

export default function ViewUserModal({
  isOpen,
  userId,
  onClose,
  onDeleted,
}: Props) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  // Fetch user when opened
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!isOpen || !userId) return;
      try {
        setLoading(true);
        setErr(null);
        const u = await getAdminUserByIdOrUsername(userId); // ⬅️ admin endpoint
        if (!mounted) return;
        setUser(u);
      } catch (e: any) {
        if (!mounted) return;
        setErr(e?.message || "Failed to load user");
        setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [isOpen, userId]);

  // Reset intermediate state when closing
  useEffect(() => {
    if (!isOpen) {
      setUser(null);
      setErr(null);
      setReason("");
      setBusy(false);
      setLoading(false);
    }
  }, [isOpen]);

  const displayName =
    [user?.firstName || "", user?.lastName || ""].join(" ").trim() ||
    "(no name)";

  const handleDelete = async () => {
    if (!user) return;
    const ok = window.confirm(
      `Delete user “${user.username}”? This cannot be undone.`
    );
    if (!ok) return;
    try {
      setBusy(true);
      setErr(null);
      await deleteUserById(user._id, reason || undefined);
      onClose();
      onDeleted?.(user._id);
    } catch (e: any) {
      setErr(e?.message || "Delete failed");
    } finally {
      setBusy(false);
    }
  };

  const fmt = (d?: string) => {
    try {
      return d ? new Date(d).toLocaleString() : "—";
    } catch {
      return "—";
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-[640px] p-5 lg:p-8"
    >
      <h4 className="font-semibold text-gray-800 mb-5 text-title-sm dark:text-white/90">
        User Detail
      </h4>

      {err && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-200">
          {err}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="h-10 w-40 rounded bg-slate-200 animate-pulse" />
          <div className="h-24 w-full rounded bg-slate-200 animate-pulse" />
        </div>
      ) : user ? (
        <div className="space-y-5">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.username}
                  className="h-16 w-16 object-cover"
                />
              ) : (
                <div className="h-16 w-16 grid place-items-center text-xs text-gray-400">
                  —
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-lg font-medium truncate flex items-center gap-2">
                {displayName}
                {user.isVerified && (
                  <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-900/20 dark:text-green-300">
                    Verified
                  </span>
                )}
              </div>
              <div className="text-sm text-gray-500 truncate">
                @{user.username}
              </div>

              <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2 text-sm text-gray-700 dark:text-gray-300">
                <span>Followers: {user.followerCount ?? 0}</span>
                <span>Following: {user.followingCount ?? 0}</span>
                <span>Gender: {user.gender || "—"}</span>
                <span>Email: {user.email || "—"}</span>
                <span>Phone: {user.phone || "—"}</span>
                <span>Created: {fmt(user.createdAt)}</span>
              </div>
            </div>
          </div>

          {user.bio ? (
            <div>
              <div className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                Bio
              </div>
              <div className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                {user.bio}
              </div>
            </div>
          ) : null}

          {/* Optional reason field */}
          <div className="mt-4">
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Reason (optional)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Why are you deleting this user?"
              className="w-full rounded-md border border-gray-300 bg-transparent p-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
            />
          </div>

          <div className="flex items-center justify-end w-full gap-3 pt-2">
            <Button size="sm" variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              size="sm"
              onClick={handleDelete}
              disabled={busy}
              className="!bg-red-600 hover:!bg-red-700 text-white"
            >
              {busy ? "Deleting…" : "Delete User"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-sm text-gray-500 dark:text-gray-400">
          User not found.
        </div>
      )}
    </Modal>
  );
}
