
import useAPI from "../hooks/useAPI";
import ProductCard from "./ProductCard";
import type { Product } from "../types/product";
import "./ProductShowcase.css";

interface RelatedProductsProps {
    product: Product;
}
export default function RelatedProducts({ product }: RelatedProductsProps) {
    const brand = (product.brand || "").replaceAll(" ", "-");
    const apiUrl = `https://json-server-gamma-gold.vercel.app/categories/${brand}`;
    const { data, loading, error } = useAPI<Product[]>(apiUrl);
    const relatedProducts = (data || [])
        .filter((item) => item.id !== product.id)
        .slice(0, 8);
    if (loading) return <p>Đang tải sản phẩm...</p>;
    if (error) return <p>Không tải được sản phẩm tương tự.</p>;
    return (
        <section className="mt-5">
            <h2 className="h4 mb-4">Sản phẩm tương tự</h2>
            {relatedProducts.length === 0 && (
                <p>Không có sản phẩm tương tự.</p>
            )}
            <div className="product-track d-flex gap-3 overflow-x-auto pb-3">
                {relatedProducts.map((item) => (
                    <div className="product-slide" key={item.id}>
                        <ProductCard product={item} />
                    </div>
                ))}
            </div>
        </section>
    );
}
