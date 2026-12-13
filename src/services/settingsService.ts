import axios from "axios";

export interface StoreSettingsData {
  storeName: string;
  address: string;
  hotline: string;
  email: string;
  openHours: string;
  shippingFee: number;
  freeShippingThreshold: number;
  deliveryNote: string;
  enableCod: boolean;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  zaloPhone: string;
}

const SETTINGS_API_URL =
  "https://api.mockfly.dev/mocks/f12fd106-edd2-422b-993d-7a4859484434/settings";
const SETTINGS_STORAGE_KEY = "blackglasses_store_settings";
export const SETTINGS_UPDATED_EVENT = "blackglasses-settings-updated";

export const defaultStoreSettings: StoreSettingsData = {
  storeName: "BLACKGLASSES",
  address: "123 Đường Demo, Phường Mẫu, TP. HCM",
  hotline: "0000 000 000",
  email: "support@blackglasses.vn",
  openHours: "08:30 - 21:30 (Thứ 2 - Chủ nhật)",
  shippingFee: 30000,
  freeShippingThreshold: 1000000,
  deliveryNote: "Giao hàng toàn quốc từ 2 - 4 ngày làm việc",
  enableCod: true,
  facebookUrl: "https://facebook.com/blackglasses",
  instagramUrl: "https://instagram.com/blackglasses",
  tiktokUrl: "https://tiktok.com/@blackglasses",
  zaloPhone: "0000000000",
};

export function getCachedStoreSettings(): StoreSettingsData {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaultStoreSettings;
    return { ...defaultStoreSettings, ...(JSON.parse(raw) as Partial<StoreSettingsData>) };
  } catch {
    return defaultStoreSettings;
  }
}

export function cacheStoreSettings(settings: StoreSettingsData): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  window.dispatchEvent(new Event(SETTINGS_UPDATED_EVENT));
}

function normalizeSettingsPayload(payload: unknown): StoreSettingsData | null {
  if (typeof payload !== "object" || payload === null) return null;
  const candidate = Array.isArray(payload) ? payload[0] : payload;
  if (typeof candidate !== "object" || candidate === null) return null;
  const rec = candidate as Record<string, unknown>;
  if (typeof rec.storeName !== "string" && typeof rec.shippingFee !== "number") {
    return null;
  }
  return {
    ...defaultStoreSettings,
    ...(rec as Partial<StoreSettingsData>),
  };
}

export async function getStoreSettings(forceApi = false): Promise<{
  settings: StoreSettingsData;
  fromFallback: boolean;
}> {
  if (!forceApi) {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      return { settings: getCachedStoreSettings(), fromFallback: false };
    }
  }

  try {
    const response = await axios.get(SETTINGS_API_URL);
    const normalized = normalizeSettingsPayload(response.data);
    if (normalized) {
      cacheStoreSettings(normalized);
      return { settings: normalized, fromFallback: false };
    }
  } catch {
    // Endpoint /settings trên Mockfly có thể chưa được tạo -> fallback đồng bộ localStorage
  }

  const fallback = getCachedStoreSettings();
  cacheStoreSettings(fallback);
  return { settings: fallback, fromFallback: true };
}

export async function saveStoreSettings(
  settings: StoreSettingsData
): Promise<StoreSettingsData> {
  try {
    await axios.put(SETTINGS_API_URL, settings);
  } catch {
    // Giữ thay đổi qua localStorage khi mock server không lưu
  }
  cacheStoreSettings(settings);
  return settings;
}

export async function resetStoreSettings(): Promise<StoreSettingsData> {
  try {
    await axios.put(SETTINGS_API_URL, defaultStoreSettings);
  } catch {
    // Giữ đồng bộ local
  }
  localStorage.removeItem(SETTINGS_STORAGE_KEY);
  window.dispatchEvent(new Event(SETTINGS_UPDATED_EVENT));
  return defaultStoreSettings;
}
