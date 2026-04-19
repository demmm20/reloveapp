import { apiCall } from "@/lib/axios";

export type BannerType = "hero" | "promo_static";

export interface Banner {
  _id: string;
  type: BannerType;
  imageUrl: string;
  title?: string;
  route?: string;
  routeParams?: string;
  order: number;
  isActive: boolean;
  createdAt: string;
}

export interface CreateBannerPayload {
  type: BannerType;
  imageUrl: string;
  title?: string;
  route?: string;
  routeParams?: string;
  order?: number;
  isActive?: boolean;
}

export type UpdateBannerPayload = Partial<Omit<CreateBannerPayload, "type">>;

export const bannerService = {
  getAll: async (): Promise<Banner[]> => {
    const res = await apiCall.get<Banner[]>("/banners/admin/all");
    return res.data;
  },

  uploadImage: async (file: File): Promise<{ imageUrl: string }> => {
    const fd = new FormData();
    fd.append("file", file);
    // Do NOT manually set Content-Type — axios detects FormData and appends
    // the correct boundary automatically. Setting it manually strips the
    // boundary and breaks multipart parsing on the server.
    // Explicitly clear Content-Type so axios doesn't forward the instance-level
    // "application/json" default. The browser then sets multipart/form-data with
    // the correct boundary automatically.
    const res = await apiCall.post<{ imageUrl: string }>(
      "/banners/admin/upload",
      fd,
      { headers: { "Content-Type": undefined } },
    );
    return res.data;
  },

  create: async (payload: CreateBannerPayload): Promise<Banner> => {
    // BE route: @Post() on @Controller('banners') → POST /banners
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
