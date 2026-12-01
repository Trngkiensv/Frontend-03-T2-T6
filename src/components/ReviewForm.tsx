import { useState } from "react";
import type { FormEvent } from "react";
import axios from "axios";
import type { ProductDetailData } from "../types/product";

interface ReviewFormProps {
    product: ProductDetailData;
    onSuccess: () => void;
}
export default function ReviewForm({ product, onSuccess }: ReviewFormProps) {
    const [userName, setUserName] = useState("");
    const [rating, setRating] = useState(5);
    const [title, setTitle] = useState("");
    const [comment, setComment] = useState("");
    const [color, setColor] = useState("");
    const [size, setSize] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (loading) return;
        setError("");
        setSuccess("");
        if (
            !userName.trim() ||
            !title.trim() ||
            !comment.trim() ||
            !color ||
            !size
        ) {
            setError("Vui lòng nhập đầy đủ thông tin.");
            return;
        }
        const payload = {
            productId: product.id,
            userName: userName.trim(),
            rating: rating,
            title: title.trim(),
            comment: comment.trim(),
            color: color,
            size: size,
            images: [],
            createdAt: new Date().toISOString(),
        };
        setLoading(true);
        axios
            .post("https://json-server-gamma-gold.vercel.app/reviews", payload)
            .then((response) => {
                if (response.status === 201) {
                    setSuccess("Gửi đánh giá thành công!");
                    setTitle("");
                    setComment("");
                    onSuccess();
                } else {
                    setError(`Response HTTP ${response.status}`);
                }
            })
            .catch(() => {
                setError("Gửi đánh giá thất bại. Vui lòng thử lại.");
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return (
        <form className="border rounded p-4 mt-4" onSubmit={handleSubmit}>
            <h3 className="h5 mb-3">Viết đánh giá</h3>
            {error && (
                <p className="text-danger" role="alert">
                    {error}
                </p>
            )}
            {success && (
                <p className="text-success" role="status">
                    {success}
                </p>
            )}
            <fieldset disabled={loading}>
                <label className="form-label d-block mb-3">
                    Họ và tên
                    <input
                        type="text"
                        className="form-control mt-1"
                        value={userName}
                        onChange={(event) => setUserName(event.target.value)}
                        required
                    />
                </label>
                <label className="form-label d-block mb-3">
                    Số sao
                    <select
                        className="form-select mt-1"
                        value={rating}
                        onChange={(event) =>
                            setRating(Number(event.target.value))
                        }
                    >
                        <option value={5}>5 sao</option>
                        <option value={4}>4 sao</option>
                        <option value={3}>3 sao</option>
                        <option value={2}>2 sao</option>
                        <option value={1}>1 sao</option>
                    </select>
                </label>
                <label className="form-label d-block mb-3">
                    Màu sắc
                    <select
                        className="form-select mt-1"
                        value={color}
                        onChange={(event) => setColor(event.target.value)}
                        required
                    >
                        <option value="">Chọn màu sắc</option>
                        {product.colors.map((item) => (
                            <option key={item.id} value={item.name}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="form-label d-block mb-3">
                    Kích thước
                    <select
                        className="form-select mt-1"
                        value={size}
                        onChange={(event) => setSize(event.target.value)}
                        required
                    >
                        <option value="">Chọn kích thước</option>
                        {product.sizes.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="form-label d-block mb-3">
                    Tiêu đề đánh giá
                    <input
                        type="text"
                        className="form-control mt-1"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        required
                    />
                </label>

                <label className="form-label d-block mb-3">
                    Nội dung đánh giá
                    <textarea
                        className="form-control mt-1"
                        rows={4}
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        required
                    />
                </label>

                <button
                    type="submit"
                    className="btn btn-dark"
                    disabled={loading}
                >
                    {loading ? "Đang gửi..." : "Gửi đánh giá"}
                </button>
            </fieldset>
        </form>
    );
}
