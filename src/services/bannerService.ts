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
