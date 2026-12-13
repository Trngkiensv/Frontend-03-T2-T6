import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useAPI from "../hooks/useAPI";
import type { ProductDetailData } from "../types/product";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import {
  getFavoriteProductIds,
  toggleFavoriteProduct,
} from "../utils/favoriteStorage";
import { formatPrice } from "../utils/format";
import ProductReviews from "../components/ProductReviews";
import TryOnGlasses from "../components/TryOnGlasses";
export default function ProductDetail() {

  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const product = products.find((item) => item.id === Number(id));

  useEffect(() => {
    setIsFavorite(
      Boolean(user && product && getFavoriteProductIds(user.id).includes(product.id))
    );
  }, [product, user]);

  if (!product) {
    return (
      <main className="container py-5">
        <h1 className="h4 text-body">Không tìm thấy sản phẩm</h1>
        <Link to="/" className="btn btn-dark mt-3">
          Về trang chủ
        </Link>
      </main>

    );

          <div
            className="d-flex align-items-center gap-3"
            role="group"
          >
            <button
              type="button"
              className="btn btn-outline-dark"
              disabled={quantity <= 1}
              onClick={() => setQuantity(quantity - 1)}
            >
              −
            </button>
            <span className="fw-semibold" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              className="btn btn-outline-dark"
              onClick={() => setQuantity(quantity + 1)}
            >
              +
            </button>
          </div>
          <div className="d-flex flex-wrap gap-3 mt-4">
            <button
              type="button"
              className="btn btn-outline-danger px-4"
              onClick={() => {
                if (!user) {
                  navigate("/login", { state: { from: `/products/${product.id}` } });
                  return;
                }
                const ids = toggleFavoriteProduct(user.id, product);
                setIsFavorite(ids.includes(product.id));
              }}
            >
              {isFavorite ? "♥ Đã yêu thích" : "♡ Yêu thích"}
            </button>
            <button
              type="button"
              className="btn btn-outline-dark px-4"
              onClick={() => addToCart(product, quantity)}
            >
              Thêm vào giỏ
            </button>
            <button
              type="button"
              className="btn btn-dark px-4"
              onClick={() => {
                addToCart(product, quantity);
                navigate("/checkout");
              }}
            >
              Mua ngay
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

