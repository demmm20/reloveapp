import { apiCall } from "@/lib/axios";

export type BannerType = "hero" | "promo_static";

export interface Banner {
  _id: string;
  type: BannerType;
  imageUrl: string;
  route?: string;
  routeParams?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
}

export interface CreateBannerPayload {
  type: BannerType;
  imageUrl: string;
  route?: string;
  routeParams?: string;
  order?: number;
  isActive?: boolean;
}

export type UpdateBannerPayload = Partial<Omit<CreateBannerPayload, "type">>;

export const bannerService = {
  uploadImage: async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("image", file);
    const res = await apiCall.post<{ imageUrl: string }>("/banners/admin/upload-image", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.imageUrl;
  },

  getAll: async (): Promise<Banner[]> => {
    const res = await apiCall.get<Banner[]>("/banners/admin/all");
    return res.data;
  },

  create: async (payload: CreateBannerPayload): Promise<Banner> => {
    const res = await apiCall.post<Banner>("/banners", payload);
    return res.data;
  },

  update: async (id: string, payload: UpdateBannerPayload): Promise<Banner> => {
    const res = await apiCall.patch<Banner>(`/banners/admin/${id}`, payload);
    return res.data;
  },

  remove: async (id: string): Promise<void> => {
    await apiCall.delete(`/banners/admin/${id}`);
  },
};
