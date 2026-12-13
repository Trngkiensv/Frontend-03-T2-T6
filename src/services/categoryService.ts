import axios from "axios";
import { categories as staticCategoryGroups } from "../data/categories";
import { products as fallbackProducts } from "../data/products";
import { getProducts } from "./productService";
import type { Product } from "../types/product";

export interface Category {
  id: number;
  name: string;
  slug: string;
  group: string;
  productCount: number;
}

const CATEGORIES_API_URL = "https://json-server-gamma-gold.vercel.app/categories";
const CATEGORIES_STORAGE_KEY = "blackglasses-admin-categories";

function countMatchingProducts(slug: string, productList: Product[]): number {
  const normalized = slug.toLowerCase();
  return productList.filter(
    (p) =>
      p.gender?.toLowerCase() === normalized ||
      p.shape?.toLowerCase() === normalized ||
      p.frameType?.toLowerCase() === normalized ||
      p.brand?.toLowerCase() === normalized
  ).length;
}

function buildSeedCategories(productList: Product[]): Category[] {
  let nextId = 1;
  return staticCategoryGroups.flatMap((grp) =>
    grp.items.map((item) => ({
      id: nextId++,
      name: item.label,
      slug: item.slug,
      group: grp.title,
      productCount: countMatchingProducts(item.slug, productList),
    }))
  );
}

export function getCachedCategories(): Category[] | null {
  try {
    const raw = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Category[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveCachedCategories(list: Category[]): void {
  localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(list));
}

function normalizeApiCategories(
  payload: unknown,
  productList: Product[]
): Category[] | null {
  const rawList = Array.isArray(payload)
    ? payload
    : typeof payload === "object" &&
        payload !== null &&
        Array.isArray((payload as { categories?: unknown[] }).categories)
      ? (payload as { categories: unknown[] }).categories
      : null;

  if (!rawList || rawList.length === 0) return null;

  const valid = rawList
    .map((item, index): Category | null => {
      if (typeof item !== "object" || item === null) return null;
      const rec = item as Record<string, unknown>;
      const slug = typeof rec.slug === "string" ? rec.slug : "";
      const name =
        typeof rec.name === "string"
          ? rec.name
          : typeof rec.label === "string"
            ? rec.label
            : "";
      if (!slug || !name) return null;
      return {
        id: typeof rec.id === "number" ? rec.id : index + 1,
        name,
        slug,
        group: typeof rec.group === "string" ? rec.group : "Khác",
        productCount:
          typeof rec.productCount === "number"
            ? rec.productCount
            : countMatchingProducts(slug, productList),
      };
    })
    .filter((c): c is Category => c !== null);

  return valid.length > 0 ? valid : null;
}

export async function getCategories(forceApi = false): Promise<{
  categories: Category[];
  fromFallback: boolean;
}> {
  const productsPromise = getProducts().catch(() => fallbackProducts);

  if (!forceApi) {
    const cached = getCachedCategories();
    if (cached) {
      const productList = await productsPromise;
      const refreshed = cached.map((cat) => ({
        ...cat,
        productCount: countMatchingProducts(cat.slug, productList),
      }));
      saveCachedCategories(refreshed);
      return { categories: refreshed, fromFallback: false };
    }
  }

  const [catResult, productList] = await Promise.all([
    axios.get(CATEGORIES_API_URL).catch(() => null),
    productsPromise,
  ]);

  if (catResult) {
    const normalized = normalizeApiCategories(catResult.data, productList);
    if (normalized) {
      saveCachedCategories(normalized);
      return { categories: normalized, fromFallback: false };
    }
  }

  const seeded = buildSeedCategories(productList);
  saveCachedCategories(seeded);
  return { categories: seeded, fromFallback: true };
}

export async function createCategory(category: Category): Promise<Category> {
  try {
    await axios.post(CATEGORIES_API_URL, category);
  } catch {
    // Server mock trên Vercel có thể chỉ đọc, vẫn lưu local
  }
  const current = getCachedCategories() ?? [];
  saveCachedCategories([...current, category]);
  return category;
}

export async function updateCategory(
  id: number,
  changes: Pick<Category, "name" | "slug" | "group">
): Promise<Category[]> {
  try {
    await axios.patch(`${CATEGORIES_API_URL}/${id}`, changes);
  } catch {
    // Giữ thay đổi local
  }
  const current = getCachedCategories() ?? [];
  const next = current.map((c) => (c.id === id ? { ...c, ...changes } : c));
  saveCachedCategories(next);
  return next;
}

export async function deleteCategoryApi(id: number): Promise<Category[]> {
  try {
    await axios.delete(`${CATEGORIES_API_URL}/${id}`);
  } catch {
    // Giữ thay đổi local
  }
  const current = getCachedCategories() ?? [];
  const next = current.filter((c) => c.id !== id);
  saveCachedCategories(next);
  return next;
}
