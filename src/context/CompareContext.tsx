import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Product } from "../types/product";

const STORAGE_KEY = "blackglasses-compare";
const MAX_PRODUCTS = 3;

interface CompareContextValue {
  products: Product[];
  error: string;
  addProduct: (product: Product) => void;
  removeProduct: (id: number) => void;
  clearProducts: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

function loadProducts(): { products: Product[]; error: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { products: [], error: "" };

    const products: unknown = JSON.parse(raw);
    if (
      !Array.isArray(products) ||
      products.length > MAX_PRODUCTS ||
      !products.every(
        (product) =>
          product !== null &&
          typeof product === "object" &&
          (typeof product.id === "number" || typeof product.id === "string") &&
          typeof product.name === "string" &&
          typeof product.price === "number" &&
          typeof product.image === "string"
      )
    ) {
      throw new Error("Dữ liệu so sánh không hợp lệ");
    }

    return { products, error: "" };
  } catch {
    return {
      products: [],
      error: "Không thể đọc danh sách so sánh. Hãy xóa dữ liệu so sánh để thử lại.",
    };
  }
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState(loadProducts);
  const { products, error } = stored;

  const saveProducts = (nextProducts: Product[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProducts));
      setStored({ products: nextProducts, error: "" });
    } catch {
      throw new Error("Không thể lưu danh sách so sánh");
    }
  };

  const addProduct = (product: Product) => {
    if (error) throw new Error(error);
    if (products.some((item) => item.id === product.id)) return;
    if (products.length >= MAX_PRODUCTS) {
      throw new Error("Chỉ có thể so sánh tối đa 3 sản phẩm");
    }
    saveProducts([...products, product]);
  };

  const removeProduct = (id: number) => {
    if (error) throw new Error(error);
    saveProducts(products.filter((product) => product.id !== id));
  };

  const clearProducts = () => saveProducts([]);

  return (
    <CompareContext.Provider
      value={{ products, error, addProduct, removeProduct, clearProducts }}
    >
      {children}
    </CompareContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare phải được dùng bên trong CompareProvider");
  }
  return context;
}
