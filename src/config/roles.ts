export const ADMIN_ROLES = ["superadmin", "admin", "it", "marketing", "cs"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const PERMISSIONS = [
  "dashboard",
  "analytics",
  "catalog",
  "users",
  "orders",
  "marketing",
  "vouchers",
  "referrals",
  "safety",
  "returns",
  "logistics",
  "payment-methods",
  "settings",
  "moderation",
  "invoices",
  "support",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROUTE_PERMISSION_MAP: Record<string, Permission> = {
  "/": "dashboard",
  "/analytics": "analytics",
  "/users": "users",
  "/catalog": "catalog",
  "/orders": "orders",
  "/marketing": "marketing",
  "/vouchers": "vouchers",
  "/referrals": "referrals",
  "/safety": "safety",
  "/logistics": "logistics",
  "/payment-methods": "payment-methods",
  "/settings": "settings",
  "/moderation": "moderation",
  "/invoices": "invoices",
  "/support": "support",
};

export const ROLE_PERMISSIONS = {
  superadmin: ["*"],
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
    "safety",
    "logistics",
    "payment-methods",
    "settings",
    "moderation",
    "invoices",
    "support",
  ],
  it: ["dashboard", "logistics", "payment-methods", "settings"],
  marketing: ["dashboard", "marketing", "vouchers", "referrals"],
  cs: ["dashboard", "users", "orders", "moderation", "support"],
} as const satisfies Record<AdminRole, readonly (Permission | "*")[]>;

export const isValidRole = (role: string): role is AdminRole =>
  ADMIN_ROLES.includes(role as AdminRole);

