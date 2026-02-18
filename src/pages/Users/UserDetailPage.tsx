// src/pages/Users/UserDetailPage.tsx
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { httpGet } from "../../lib/http";
import type {
  ApiProductCard,
  CardsResponse,
} from "../Products/AdminProductsPage";
import Button from "../../components/ui/button/Button";
import SellerInfoCard from "../../components/users/SellerInfoCard";

/* ---------- Types ---------- */

type PublicUser = {
  _id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  gender: "male" | "female" | null;
  followerCount: number;
  followingCount: number;
  bio: string | null;
  email?: string | null;
  phone?: string | null;
  isVerified?: boolean;
  createdAt?: string;
};

type SearchResp = {
  data: PublicUser[];
  paging: { page: number; limit: number; total: number; hasNext: boolean };
};

/* ---------- Helpers ---------- */

const fmtMoney = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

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

const fullNameOf = (u: PublicUser | null) => {
  if (!u) return "";
  const fn = u.firstName?.trim() || "";
  const ln = u.lastName?.trim() || "";
  const combined = `${fn} ${ln}`.trim();
  return combined || u.username;
};

/* =======================================================
   PAGE: /u/:username
======================================================= */

export default function UserDetailPage() {
  const { username } = useParams<{ username: string }>();

  const [user, setUser] = useState<PublicUser | null>(null);
  const [userLoading, setUserLoading] = useState(false);
  const [userError, setUserError] = useState<string | null>(null);

  const [products, setProducts] = useState<ApiProductCard[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;

    const load = async () => {
      setUserLoading(true);
      setUserError(null);
      setUser(null);
      setProducts([]);
      setProductsError(null);

      try {
        // 1) Find user by username via admin search
        const params = new URLSearchParams({
          page: "1",
          limit: "5",
          q: username,
        });

        const res = await httpGet<SearchResp>(
          `/admin/users/search?${params.toString()}`
        );

        const found =
          res.data?.find((u) => u.username === username) ??
          res.data?.[0] ??
          null;

        if (!found) {
          setUserError("User not found");
          return;
        }

        setUser(found);

        // 2) Load products posted by this user (sellerId)
        setProductsLoading(true);
        try {
          const qp = new URLSearchParams();
          qp.set("limit", "50");
          qp.set("includeSeller", "false");
          qp.set("sellerId", found._id); // 👈 BE: filter by sellerId in GetProductsQueryDto

          const cards = await httpGet<CardsResponse>(
            `/products/cards?${qp.toString()}`
          );

          setProducts(cards.data || []);
        } catch (e: any) {
          setProductsError(e?.message || "Failed to load products");
        } finally {
          setProductsLoading(false);
        }
      } catch (e: any) {
        setUserError(e?.message || "Failed to load user");
      } finally {
        setUserLoading(false);
      }
    };

    load();
  }, [username]);

  const productsCount = products.length;

  return (
    <div className="space-y-5">
      {/* Breadcrumb / Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">
            User Detail
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Admin view of @{username}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/users"
            className="rounded-full border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/[0.04]"
          >
            ← Back to users
          </Link>
        </div>
      </div>

      {userLoading && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03] dark:text-gray-400">
          Loading user…
        </div>
      )}

      {!userLoading && userError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/15 dark:text-red-200">
          {userError}
        </div>
      )}

      {!userLoading && !userError && (
        <>
          {/* Top cards: Meta + Info */}
          <div className="grid gap-5 xl:grid-cols-[minmax(0,2.1fr)_minmax(0,1.9fr)]">
            <UserMetaCard
              user={user}
              productsCount={productsCount}
              productsLoading={productsLoading}
            />
            <UserInfoCard user={user} />
          </div>

          {/* Middle: Seller Information (if user is or was a seller) */}
          {user && <SellerInfoCard userId={user._id} />}

          {/* Bottom: Address (placeholder) + Products posted */}
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,2.6fr)]">
            <UserAddressCard />
            <UserProductsCard
              products={products}
              loading={productsLoading}
              error={productsError}
            />
          </div>
        </>
      )}
    </div>
  );
}

/* =======================================================
   Card components – using your template styling
======================================================= */

type UserCardProps = {
  user: PublicUser | null;
};

/* --- Meta card: avatar, name, stats --- */
function UserMetaCard(props: {
  user: PublicUser | null;
  productsCount: number;
  productsLoading: boolean;
}) {
  const { user, productsCount, productsLoading } = props;
  const name = fullNameOf(user);

  const createdLabel = user?.createdAt ? fmtDate(user.createdAt) : "—";

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col items-center w-full gap-6 xl:flex-row">
          <div className="w-20 h-20 overflow-hidden border border-gray-200 rounded-full bg-white dark:border-gray-800 dark:bg-gray-800">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="grid w-full h-full text-xs text-gray-400 place-items-center">
                No avatar
              </div>
            )}
          </div>

          <div className="order-3 text-center xl:order-2 xl:text-left">
            <h4 className="mb-1 text-lg font-semibold text-gray-800 dark:text-white/90">
              {name || "(no name)"}
            </h4>
            <div className="flex flex-col items-center gap-1 text-center xl:flex-row xl:gap-3 xl:text-left">
              <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <span>@{user?.username ?? "—"}</span>
                {user?.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Verified
                  </span>
                )}
              </p>
              <div className="hidden h-3.5 w-px bg-gray-300 dark:bg-gray-700 xl:block" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Joined: {createdLabel}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-4 text-xs text-gray-500 xl:justify-start dark:text-gray-400">
              <span>
                Followers:{" "}
                <span className="font-semibold text-gray-800 dark:text-white/90">
                  {user?.followerCount ?? 0}
                </span>
              </span>
              <span className="hidden w-px h-3 bg-gray-300 dark:bg-gray-700 sm:block" />
              <span>
                Following:{" "}
                <span className="font-semibold text-gray-800 dark:text-white/90">
                  {user?.followingCount ?? 0}
                </span>
              </span>
              <span className="hidden w-px h-3 bg-gray-300 dark:bg-gray-700 sm:block" />
              <span>
                Products posted:{" "}
                <span className="font-semibold text-gray-800 dark:text-white/90">
                  {productsLoading ? "…" : productsCount}
                </span>
              </span>
            </div>
          </div>

          {/* Right side – you can put quick actions here later */}
          <div className="flex items-center order-2 gap-2 grow xl:order-3 xl:justify-end">
            <Button
              size="sm"
              variant="outline"
              className="rounded-full px-5"
              onClick={() => {
                if (!user) return;
                window.open(`/u/${user.username}`, "_blank");
              }}
            >
              View public profile
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --- Info card: email, phone, gender, bio --- */
function UserInfoCard({ user }: UserCardProps) {
  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
            Personal Information
          </h4>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
            <InfoItem
              label="User ID"
              value={user?._id || "—"}
              className="lg:col-span-2"
            />
            <InfoItem label="First Name" value={user?.firstName || "—"} />
            <InfoItem label="Last Name" value={user?.lastName || "—"} />
            <InfoItem label="Email" value={user?.email || "—"} />
            <InfoItem label="Phone" value={user?.phone || "—"} />
            <InfoItem
              label="Gender"
              value={
                user?.gender
                  ? user.gender === "female"
                    ? "Female"
                    : "Male"
                  : "—"
              }
            />
            <InfoItem
              label="Bio"
              className="lg:col-span-2"
              value={user?.bio || "—"}
            />
          </div>
        </div>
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
      <p className="text-sm font-medium text-gray-800 dark:text-white/90">
        {value}
      </p>
    </div>
  );
}

/* --- Address card (placeholder – wire to BE later) --- */
function UserAddressCard() {
  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-4">
            Address
          </h4>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No address data wired yet. You can later hook this card to
            user-address endpoints (shipping / billing addresses).
          </p>
        </div>
      </div>
    </div>
  );
}

/* --- Products card: list products posted by this user --- */
function UserProductsCard(props: {
  products: ApiProductCard[];
  loading: boolean;
  error: string | null;
}) {
  const { products, loading, error } = props;

  const rows = useMemo(
    () =>
      products.map((p) => {
        const sRaw: any =
          (p as any).stock ??
          (p as any).availableStock ??
          (p as any).remainingStock ??
          0;
        const stock = Number.isFinite(Number(sRaw)) ? Number(sRaw) : 0;

        return {
          id: p._id,
          name: p.name,
          image: p.imageUrl || "/images/product/product-01.jpg",
          type: p.isRelax ? "Relax" : "Regular",
          priceLabel: fmtMoney(p.finalPrice ?? p.price),
          stock,
          createdAtLabel: fmtDate(p.createdAt || p.updatedAt),
        };
      }),
    [products]
  );

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Products posted
          </h4>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {loading
              ? "Loading products…"
              : `${rows.length} product${rows.length === 1 ? "" : "s"} found`}
          </p>
        </div>
      </div>

      {loading && (
        <div className="py-6 text-sm text-gray-500 dark:text-gray-400">
          Loading…
        </div>
      )}

      {!loading && error && (
        <div className="py-4 text-sm text-red-600 dark:text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && rows.length === 0 && (
        <div className="py-6 text-sm text-gray-500 dark:text-gray-400">
          No products posted yet.
        </div>
      )}

      {!loading && !error && rows.length > 0 && (
        <div className="overflow-x-auto custom-scrollbar -mx-3 sm:mx-0">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="px-3 py-2 text-xs font-medium text-left text-gray-500 whitespace-nowrap dark:text-gray-400">
                  Product
                </th>
                <th className="px-3 py-2 text-xs font-medium text-left text-gray-500 whitespace-nowrap dark:text-gray-400">
                  Type
                </th>
                <th className="px-3 py-2 text-xs font-medium text-left text-gray-500 whitespace-nowrap dark:text-gray-400">
                  Price
                </th>
                <th className="px-3 py-2 text-xs font-medium text-left text-gray-500 whitespace-nowrap dark:text-gray-400">
                  Stock
                </th>
                <th className="px-3 py-2 text-xs font-medium text-left text-gray-500 whitespace-nowrap dark:text-gray-400">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-gray-50/60 dark:hover:bg-white/[0.03]"
                >
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                        <img
                          src={row.image}
                          alt={row.name}
                          className="object-cover w-10 h-10"
                        />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
                          {row.name}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {row.createdAtLabel}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-700 whitespace-nowrap dark:text-gray-300">
                    {row.type}
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-700 whitespace-nowrap dark:text-gray-300">
                    {row.priceLabel}
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-700 whitespace-nowrap dark:text-gray-300">
                    {row.stock}
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-700 whitespace-nowrap dark:text-gray-300">
                    {row.createdAtLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
