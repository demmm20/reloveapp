export const ROLE_PERMISSIONS = {
  OWNER: ["*"],

  IT: ["system.manage", "catalog.manage", "users.view"],

  MARKETING: ["marketing.view", "voucher.manage", "analytics.view"],

  CS: ["orders.view", "orders.manage", "users.view"],
} as const;
