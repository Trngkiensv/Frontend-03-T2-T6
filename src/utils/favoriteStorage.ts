import type { Product } from "../types/product";

function storageKey(userId: string): string {
  return `blackglasses-favorites-${userId}`;
}

export function getFavoriteProductIds(userId: string): number[] {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    const ids: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(ids)
      ? ids.filter((id): id is number => Number.isInteger(id))
      : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteProduct(
  userId: string,
  product: Product
): number[] {
  const ids = getFavoriteProductIds(userId);
  const updatedIds = ids.includes(product.id)
    ? ids.filter((id) => id !== product.id)
    : [...ids, product.id];
  localStorage.setItem(storageKey(userId), JSON.stringify(updatedIds));
  return updatedIds;
}

export function removeFavoriteProduct(
  userId: string,
  productId: number
): number[] {
  const updatedIds = getFavoriteProductIds(userId).filter(
    (id) => id !== productId
  );
  localStorage.setItem(storageKey(userId), JSON.stringify(updatedIds));
  return updatedIds;
}
