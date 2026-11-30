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
