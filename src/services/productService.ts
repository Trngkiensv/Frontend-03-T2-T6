import axios from "axios";
import type { Product } from "../types/product";

const PRODUCTS_URL =
    "https://json-server-gamma-gold.vercel.app/products";

export async function getProducts(q = ""): Promise<Product[]> {
    const response = await axios.get(PRODUCTS_URL, {
        params: q ? { q: "Black" } : {},
    });
    if (Array.isArray(response.data)) {
        return response.data;
    }
    if (response.data && Array.isArray(response.data.products)) {
        return response.data.products;
    }
    throw new Error("API err");
}

export async function createProduct(product: Product): Promise<Product> {
    const response = await axios.post<Product>(PRODUCTS_URL, product);
    return response.data ?? product;
}

export async function updateProduct(
    id: number,
    changes: Partial<Product>,
): Promise<Product> {
    const response = await axios.patch<Product>(`${PRODUCTS_URL}/${id}`, changes);
    return response.data;
}

export async function deleteProduct(id: number): Promise<void> {
    await axios.delete(`${PRODUCTS_URL}/${id}`);
}
