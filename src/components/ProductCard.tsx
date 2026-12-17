import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useCompare } from "../context/CompareContext";
import { formatPrice } from "../utils/format";
import type { Product } from "../types/product";
import {
    getFavoriteProductIds,
    toggleFavoriteProduct,
} from "../utils/favoriteStorage";

interface ProductCardProps {
    product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
    const { addToCart } = useCart();
    const { products: comparedProducts, addProduct, removeProduct } = useCompare();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isFavorite, setIsFavorite] = useState(false);
    const [compareError, setCompareError] = useState("");
    const isCompared = comparedProducts.some((item) => item.id === product.id);
    const rating = Math.max(0, Math.min(5, product.ratingAverage || 0));
    const stars = Math.round(rating);

    useEffect(() => {
        setIsFavorite(
            Boolean(user && getFavoriteProductIds(user.id).includes(product.id))
        );
    }, [product.id, user]);

    const handleFavoriteClick = () => {
        if (!user) {
            navigate("/login", {
                state: { from: `/products/${product.id}` },
            });
            return;
        }

        const favoriteIds = toggleFavoriteProduct(user.id, product);
        setIsFavorite(favoriteIds.includes(product.id));
    };

    const handleCompareClick = () => {
        try {
            setCompareError("");
            if (isCompared) {
                removeProduct(product.id);
            } else {
                addProduct(product);
            }
        } catch (error) {
            setCompareError(
                error instanceof Error ? error.message : "Không thể cập nhật so sánh"
            );
        }
    };

    return (
        <article className="card h-100 shadow-sm">
            <img
                src={product.image}
                alt={product.name}
                className="card-img-top p-3"
                style={{ height: 180, objectFit: "contain" }}
            />
            <div className="card-body d-flex flex-column">
                <div className="mb-2">
                    {product.isFeatured && <span className="badge text-bg-primary me-1">Nổi bật</span>}
                    {product.isBestSeller && <span className="badge text-bg-warning me-1">Bán chạy</span>}
                    {product.isNew && <span className="badge text-bg-success">Mới nhất</span>}
                </div>
                <h5>{product.name}</h5>
                <p className="fw-bold text-danger">{formatPrice(product.price)}</p>
                <p className="text-warning">
                    {"★".repeat(stars)}{"☆".repeat(5 - stars)}
                    <span className="text-secondary ms-2">{rating.toFixed(1)}/5</span>
                </p>
                <button
                    type="button"
                    className={`btn btn-sm mb-2 ${
                        isFavorite ? "btn-danger" : "btn-outline-danger"
                    }`}
                    onClick={handleFavoriteClick}
                    aria-pressed={isFavorite}
                >
                    {isFavorite ? "♥ Đã yêu thích" : "♡ Thêm yêu thích"}
                </button>
                <button
                    type="button"
                    className={`btn btn-sm mb-2 ${
                        isCompared ? "btn-secondary" : "btn-outline-secondary"
                    }`}
                    onClick={handleCompareClick}
                    aria-pressed={isCompared}
                >
                    {isCompared ? "Bỏ so sánh" : "So sánh"}
                </button>
                {compareError && (
                    <p className="text-danger small" role="alert">{compareError}</p>
                )}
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
