import { useState } from "react";
import useAPI from "../hooks/useAPI";
import type { ProductDetailData, Review } from "../types/product";
import ReviewForm from "./ReviewForm";
interface ProductReviewsProps {
    product: ProductDetailData;
}
export default function ProductReviews({ product }: ProductReviewsProps) {
    const [showAll, setShowAll] = useState(false);
    const previews = product.reviewPreviews || [];
    const [reviewVersion, setReviewVersion] = useState(0);
    return (
        <section className="mt-5 pt-4 border-top">
            <h2 className="h4 mb-3">Đánh giá sản phẩm</h2>
            <p>
                <strong>{product.ratingAverage || 0}/5</strong>
                {" · "}
                {product.reviewCount || 0} đánh giá
            </p>
            {showAll ? (
                <ReviewList key={reviewVersion} productId={product.id} />
            ) : (
                <div>
                    {previews.length === 0 && <p>Chưa có đánh giá tóm tắt.</p>}
                    {previews.map((review) => (
                        <article
                            key={review.id}
                            className="border rounded p-3 mb-3"
                        >
                            <div className="d-flex flex-wrap justify-content-between gap-2">
                                <strong>{review.userName}</strong>
                                <span className="small text-body-secondary">
                                    {review.createdAt}
                                </span>
                            </div>
                            <p className="text-warning my-2">
                                {"★".repeat(review.rating)}
                                {"☆".repeat(5 - review.rating)}
                            </p>
                            <p className="mb-0">{review.comment}</p>
                        </article>
                    ))}
                </div>
            )}
            <button
                type="button"
                className="btn btn-outline-dark mt-2"
                onClick={() => setShowAll(!showAll)}
            >
                {showAll ? "Thu gọn" : "Xem thêm"}
            </button>
            <ReviewForm
                product={product}
                onSuccess={() => {
                    setShowAll(true);
                    setReviewVersion((value) => value + 1);
                }}
            />
        </section>
    );
}

interface ReviewListProps {
    productId: number;
}

function ReviewList({ productId }: ReviewListProps) {
    const { data, error, loading } = useAPI<Review[]>(
        `https://json-server-gamma-gold.vercel.app/reviews?productId=${productId}`,
    );

    if (loading) {
        return <p role="status">Đang tải đánh giá...</p>;
    }

    if (error) {
        return <p className="text-danger">{error}</p>;
    }

    const reviews = data || [];

    if (reviews.length === 0) {
        return <p>Chưa có đánh giá cho sản phẩm này.</p>;
    }

    return (
        <div>
            {reviews.map((review) => (
                <article key={review.id} className="border rounded p-3 mb-3">
                    <div className="d-flex flex-wrap justify-content-between gap-2">
                        <strong>{review.userName}</strong>
                        <span className="small text-body-secondary">
                            {review.createdAt}
                        </span>
                    </div>
                    <p className="text-warning my-2">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                    </p>
                    <h3 className="h6">{review.title}</h3>

                    <p className="small text-body-secondary">
                        Màu: {review.color} · Kích thước: {review.size}
                    </p>
                    <p>{review.comment}</p>

                    <div className="d-flex flex-wrap gap-2">
                        {review.images.map((image, index) => (
                            <img
                                key={index}
                                src={image}
                                alt={`Ảnh đánh giá của ${review.userName} - ${index + 1}`}
                                width={140}
                                className="img-fluid rounded"
                                loading="lazy"
                            />
                        ))}
                    </div>
                </article>
            ))}
        </div>
    );
}
