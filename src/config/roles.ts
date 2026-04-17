export type AdminRole = "owner" | "admin" | "it" | "marketing" | "cs";

/**
 * UI-level permission keys for each admin role.
 * Used to gate sidebar items and buttons — add keys as needed.
 *
 * "owner" uses wildcard "*" (all access).
 * All other roles list explicit permission keys that must match
 * the `permission` prop on NavItem in AppSidebar.tsx.
 */
export const ROLE_PERMISSIONS = {
  owner: ["*"],

  // Full access except role management — add keys as new sections are built
  admin: [
    "dashboard",
    "analytics",
    "catalog",
    "users",
    "orders",
    "returns",
    "marketing",
    "vouchers",
    "referrals",
    "logistics",
    "payment-methods",
    "settings",
    "moderation",
    "invoices",
    "support",
  ],

  // JNE, payment methods, and app settings
  it: ["dashboard", "logistics", "payment-methods", "settings"],

  // Promotions and referral programs
  marketing: ["dashboard", "marketing", "vouchers", "referrals"],

  // Customer-facing ops: users, orders, and content moderation
  cs: ["dashboard", "users", "orders", "returns", "moderation"],
} as const;
