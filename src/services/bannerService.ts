import axios from "axios";
import type { Banner, BannerResponse } from "../types/banner";

const BANNERS_URL = "https://json-server-gamma-gold.vercel.app/banners";

export async function getBanners(): Promise<Banner[]> {
  const response = await axios.get<BannerResponse>(BANNERS_URL);
  if (Array.isArray(response.data)) {
    return response.data;
  }
  if (response.data && Array.isArray(response.data.banners)) {
    return response.data.banners;
  }
  throw new Error("Không tải được danh sách banner từ API");
}

export async function createBanner(banner: Banner): Promise<Banner> {
  const response = await axios.post<Banner>(BANNERS_URL, banner);
  return response.data ?? banner;
}

export async function updateBanner(
  id: number,
  changes: Partial<Banner>
): Promise<Banner> {
  const response = await axios.patch<Banner>(`${BANNERS_URL}/${id}`, changes);
  return response.data;
}

export async function deleteBannerApi(id: number): Promise<void> {
  await axios.delete(`${BANNERS_URL}/${id}`);
}
