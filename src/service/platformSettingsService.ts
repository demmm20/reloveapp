import { apiCall } from "@/lib/axios";

const BASE = "/admin/platform-settings";

export interface WarehouseAddress {
  recipientName: string;
  phoneNumber: string;
  fullAddress: string;
  province?: string;
  city?: string;
  district?: string;
  subDistrict?: string;
  postalCode?: string;
  addressDetail?: string;
  locationCode?: string;
}

export interface PlatformSettings {
  key: string;
  reloveWarehouseAddress?: WarehouseAddress;
  reloveShippingDeadlineDays?: number;
}

export const platformSettingsService = {
  get: async () => {
    const res = await apiCall.get<PlatformSettings>(BASE);
    return res.data;
  },

  updateReloveWarehouseAddress: async (payload: WarehouseAddress) => {
    const res = await apiCall.put<PlatformSettings>(
      `${BASE}/relove-warehouse-address`,
      payload,
    );
    return res.data;
  },

  updateReloveShippingDeadlineDays: async (days: number) => {
    const res = await apiCall.put<PlatformSettings>(
      `${BASE}/relove-shipping-deadline-days`,
      { days },
    );
    return res.data;
  },
};
