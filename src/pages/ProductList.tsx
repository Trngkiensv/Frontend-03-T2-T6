import { useParams } from "react-router-dom";
import useAPI from "../hooks/useAPI";
import ProductCard from "../components/ProductCard";
import type { Product, ProductResponse } from "../types/product";
import { useEffect, useState } from "react";
export default function ProductList() {
    const { slug } = useParams();
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [gender, setGender] = useState("");
    const [shape, setShape] = useState("");
    const [frameType, setFrameType] = useState("");
    const [brand, setBrand] = useState("");

    useEffect(() => {
        setMinPrice("");
        setMaxPrice("");
        setGender("");
        setShape("");
        setFrameType("");
        setBrand("");
    }, [slug]);
    let apiUrl = "https://json-server-gamma-gold.vercel.app/products?q=Black";

    if (slug) {
        apiUrl = `https://json-server-gamma-gold.vercel.app/categories/${encodeURIComponent(slug)}`;
    }
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 16;
    const { data, error, loading } = useAPI<ProductResponse>(apiUrl);
    let products;
    if (Array.isArray(data)) {
        products = data;
    } else {
        products = data?.products || [];
    }
    function matchesProduct(product: Product) {
        if (minPrice !== "" && product.price < Number(minPrice)) {
            return false;
        }
        if (maxPrice !== "" && product.price > Number(maxPrice)) {
            return false;
        }
        if (gender !== "" && product.gender !== gender) {
            return false;
        }
        if (shape !== "" && product.shape !== shape) {
            return false;
        }
        if (frameType !== "" && product.frameType !== frameType) {
            return false;
        }
        if (brand !== "" && product.brand !== brand) {
            return false;
        }
        return true;
    }
    const displayedProducts = products.filter(matchesProduct);
    const totalPages = Math.ceil(displayedProducts.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const pageProducts = displayedProducts.slice(
        startIndex,
        startIndex + pageSize,
    );
    if (loading) {
        return (
            <main className="container py-4" role="status">
                Đang tải sản phẩm...
            </main>
        );
    }
    if (error) {
        return (
            <main className="container py-4 text-danger" role="alert">
                {error}
            </main>
        );
    }
    return (
        <main className="container py-4">
            <div className="row g-3 mb-3">
                <label className="col-12 col-md-6 col-lg-2">
                    Giá từ
                    <input
                        type="number"
                        min={0}
                        className="form-control mt-1"
                        value={minPrice}
                        onChange={(event) => setMinPrice(event.target.value)}
                    />
                </label>
                <label className="col-12 col-md-6 col-lg-2">
                    Giá đến
                    <input
                        type="number"
                        min={0}
                        className="form-control mt-1"
                        value={maxPrice}
                        onChange={(event) => setMaxPrice(event.target.value)}
                    />
                </label>
                <label className="col-12 col-md-6 col-lg-2">
                    Giới tính
                    <select
                        className="form-select mt-1"
                        value={gender}
                        onChange={(event) => setGender(event.target.value)}
                    >
                        <option value="">Tất cả</option>
                        <option value="Nam">Nam</option>
                        <option value="Nữ">Nữ</option>
                        <option value="Unisex">Unisex</option>
                        <option value="Trẻ em">Trẻ em</option>
                    </select>
                </label>

                <label className="col-12 col-md-6 col-lg-2">
                    Kiểu dáng
                    <select
                        className="form-select mt-1"
                        value={shape}
                        onChange={(event) => setShape(event.target.value)}
                    >
                        <option value="">Tất cả</option>
                        <option value="Vuông">Vuông</option>
                        <option value="Chữ nhật">Chữ nhật</option>
                        <option value="Tròn">Tròn</option>
                        <option value="Browline">Browline</option>
                        <option value="Oval">Oval</option>
                        <option value="Đa giác">Đa giác</option>
                        <option value="Mắt mèo">Mắt mèo</option>
                        <option value="Phi công">Phi công</option>
                        <option value="Thể thao">Thể thao</option>
                    </select>
                </label>

                <label className="col-12 col-md-6 col-lg-2">
                    Loại gọng
                    <select
                        className="form-select mt-1"
                        value={frameType}
                        onChange={(event) => setFrameType(event.target.value)}
                    >
                        <option value="">Tất cả</option>
                        <option value="Nguyên khung">Nguyên khung</option>
                        <option value="Xẻ cước">Xẻ cước</option>
                        <option value="Bắt ốc">Bắt ốc</option>
                        <option value="Clip-on">Clip-on</option>
                    </select>
                </label>

                <label className="col-12 col-md-6 col-lg-2">
                    Thương hiệu
                    <select
                        className="form-select mt-1"
                        value={brand}
                        onChange={(event) => setBrand(event.target.value)}
                    >
                        <option value="">Tất cả</option>
                        <option value="Bolon">Bolon</option>
                        <option value="Molsion">Molsion</option>
                        <option value="Ray-ban">Ray-ban</option>
                        <option value="Prada">Prada</option>
                        <option value="Oakley">Oakley</option>
                        <option value="Armani Exchange">Armani Exchange</option>
                    </select>
                </label>
            </div>
            <button
                type="button"
                className="btn btn-outline-secondary mb-4"
                onClick={() => {
                    setMinPrice("");
                    setMaxPrice("");
                    setGender("");
                    setShape("");
                    setFrameType("");
                    setBrand("");
                }}
            >
                Xóa bộ lọc
            </button>

            <h1 className="h3 mb-4">Danh sách kính mát</h1>
            {displayedProducts.length === 0 && (
                <p>Không tìm thấy sản phẩm phù hợp.</p>
            )}

            <div className="row g-4">
                {pageProducts.map((product) => (
                    <div className="col-12 col-sm-6 col-lg-3" key={product.id}>
                        <ProductCard product={product} />
                    </div>
                ))}
            </div>
            {totalPages > 1 && (
                <nav className="mt-4">
                    <ul className="pagination justify-content-center flex-wrap">
                        {Array.from({ length: totalPages }).map((_, index) => (
                            <li
                                key={index + 1}
                                className={`page-item ${
                                    currentPage === index + 1 ? "active" : ""
                                }`}
                            >
                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() => setCurrentPage(index + 1)}
                                >
                                    {index + 1}
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
        </main>
    );
}
