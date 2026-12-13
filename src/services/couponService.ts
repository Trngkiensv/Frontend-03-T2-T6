import axios from "axios";

export type DiscountType = "percent" | "fixed" | "freeship";

export interface Coupon {
  id: number;
  code: string;
  type: DiscountType;
  value: number;
  minOrder: number;
  expiresAt: string;
  isActive: boolean;
}

const COUPONS_API_URL =
  "https://api.mockfly.dev/mocks/f12fd106-edd2-422b-993d-7a4859484434/coupons";
const COUPONS_STORAGE_KEY = "blackglasses-coupons";
export const COUPONS_UPDATED_EVENT = "blackglasses-coupons-updated";

export const defaultCoupons: Coupon[] = [
  {
    id: 1,
    code: "DISCOUNT10",
    type: "percent",
    value: 10,
    minOrder: 0,
    expiresAt: "2027-12-31",
    isActive: true,
  },
  {
    id: 2,
    code: "FREESHIP",
    type: "freeship",
    value: 0,
    minOrder: 0,
    expiresAt: "2027-12-31",
    isActive: true,
  },
  {
    id: 3,
    code: "BLACKGLASSES",
    type: "fixed",
    value: 50000,
    minOrder: 0,
    expiresAt: "2027-12-31",
    isActive: true,
  },
  {
    id: 4,
    code: "VIP20",
    type: "percent",
    value: 20,
    minOrder: 1000000,
    expiresAt: "2027-12-31",
    isActive: false,
  },
];

export function isCouponExpired(dateStr: string): boolean {
  return new Date(`${dateStr}T23:59:59`) < new Date();
}

export function getCachedCoupons(): Coupon[] {
  try {
    const raw = localStorage.getItem(COUPONS_STORAGE_KEY);
    if (!raw) return defaultCoupons;
    const parsed = JSON.parse(raw) as Coupon[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultCoupons;
  } catch {
    return defaultCoupons;
  }
}

export function saveCachedCoupons(list: Coupon[]): void {
  localStorage.setItem(COUPONS_STORAGE_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(COUPONS_UPDATED_EVENT));
}

function normalizeCouponList(payload: unknown): Coupon[] | null {
  if (!Array.isArray(payload)) return null;
  const valid = payload.filter(
    (item): item is Coupon =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as Coupon).code === "string"
  );
  return valid.length > 0 ? valid : null;
}

export async function getCoupons(forceApi = false): Promise<{
  coupons: Coupon[];
  fromFallback: boolean;
}> {
  if (!forceApi) {
    const raw = localStorage.getItem(COUPONS_STORAGE_KEY);
    if (raw) {
      return { coupons: getCachedCoupons(), fromFallback: false };
    }
  }

  try {
    const response = await axios.get(COUPONS_API_URL);
    const normalized = normalizeCouponList(response.data);
    if (normalized) {
      saveCachedCoupons(normalized);
      return { coupons: normalized, fromFallback: false };
    }
  } catch {
    // Mockfly endpoint có thể chưa cấu hình /coupons -> fallback đồng bộ với Cart
  }

  const fallback = getCachedCoupons();
  saveCachedCoupons(fallback);
  return { coupons: fallback, fromFallback: true };
}

export async function createCoupon(coupon: Coupon): Promise<Coupon> {
  try {
    await axios.post(COUPONS_API_URL, coupon);
  } catch {
    // Giữ đồng bộ qua localStorage khi mock server không lưu
  }
  const current = getCachedCoupons();
  const next = [coupon, ...current];
  saveCachedCoupons(next);
  return coupon;
}

export async function updateCouponStatus(
  id: number,
  isActive: boolean
): Promise<Coupon[]> {
  try {
    await axios.patch(`${COUPONS_API_URL}/${id}`, { isActive });
  } catch {
    // Giữ đồng bộ qua localStorage khi mock server không lưu
  }
  const next = getCachedCoupons().map((c) =>
    c.id === id ? { ...c, isActive } : c
  );
  saveCachedCoupons(next);
  return next;
}

export async function deleteCouponApi(id: number): Promise<Coupon[]> {
  try {
    await axios.delete(`${COUPONS_API_URL}/${id}`);
  } catch {
    // Giữ đồng bộ qua localStorage khi mock server không lưu
  }
  const next = getCachedCoupons().filter((c) => c.id !== id);
  saveCachedCoupons(next);
  return next;
}
