import type { Product, Review } from "../types/product";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";
import { Link } from "react-router-dom";

interface ProductCardProps {
    product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
    const { addToCart } = useCart();
    const rating = product.ratingAverage || 0;
    const starCount = Math.min(5, Math.max(0, Math.round(rating)));
    return (
        <article className="card h-100 shadow-sm">
            <img
                src={product.image}
                alt={product.name}
                className="card-img-top bg-light p-3"
                style={{ height: 180, objectFit: "contain" }}
            />
            <div className="card-body d-flex flex-column">
                <div className="d-flex flex-wrap gap-1 mb-2">
                    {product.isFeatured && (
                        <span className="badge text-bg-primary">Nổi bật</span>
                    )}
                    {product.isBestSeller && (
                        <span className="badge text-bg-warning">Bán chạy</span>
                    )}
                    {product.isNew && (
                        <span className="badge text-bg-success">Mới nhất</span>
                    )}
                </div>
                <h2 className="card-title h5">{product.name}</h2>
                <p className="card-text fw-bold text-danger">
                    {formatPrice(product.price)}
                </p>
                <div className="d-flex align-items-center gap-2 mb-3">
                    <span className="text-warning">
                        {"★".repeat(starCount)}
                        <span className="text-secondary">
                            {"☆".repeat(5 - starCount)}
                        </span>
                    </span>
                    <span className="small text-secondary">
                        {rating.toFixed(1)}/5
                    </span>
                </div>
                <Link
                    to={`/products/${product.id}`}
                    className="btn btn-outline-dark btn-sm mb-2"
                >
                    Xem chi tiết
                </Link>
                <button
                    id={`add-to-cart-${product.id}`}
                    type="button"
                    className="btn btn-dark btn-sm mt-auto"
                    onClick={() => addToCart(product)}
                >
                    Thêm vào giỏ
                </button>
            </div>
        </article>
    );
}
