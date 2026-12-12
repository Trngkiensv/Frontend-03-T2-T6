import ProductCard from "../components/ProductCard";
import type { BannerResponse } from "../types/banner";
import ProductShowcase from "../components/ProductShowcase";
import useAPI from "../hooks/useAPI";
import type { ProductResponse } from "../types/product";
import { useState } from "react";
export default function Home() {
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 16;
    const { data, error, loading } = useAPI<ProductResponse>(
        "https://json-server-gamma-gold.vercel.app/products",
    );
    let products;
    if (Array.isArray(data)) {
        products = data;
    } else {
        products = data?.products || [];
    }
    const totalPages = Math.ceil(products.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const pageProducts = products.slice(startIndex, startIndex + pageSize);
    const {
        data: bannerData,
        // error: bannerError,
        // loading: bannerLoading,
    } = useAPI<BannerResponse>(
        "https://json-server-gamma-gold.vercel.app/banners",
    );
    let banners;
    if (Array.isArray(bannerData)) {
        banners = bannerData;
    } else {
        banners = bannerData?.banners || [];
    }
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
        <main className="container py-4 text-start">
            <section
                id="homeBanner"
                className="carousel slide mb-4"
                data-bs-interval="false"
            >
                <div className="carousel-inner rounded">
                    {banners.map((banner, index) => (
                        <div
                            key={banner.id}
                            className={`carousel-item ${index === 0 ? "active" : ""}`}
                        >
                            <img
                                src={banner.image}
                                alt={banner.title}
                                className="d-block w-100 img-fluid"
                                width={1200}
                                height={360}
                            />
                        </div>
                    ))}
                </div>
                <button
                    className="carousel-control-prev"
                    type="button"
                    data-bs-target="#homeBanner"
                    data-bs-slide="prev"
                >
                    <span
                        className="carousel-control-prev-icon bg-dark rounded-circle"
                        aria-hidden="true"
                    />
                </button>
                <button
                    className="carousel-control-next"
                    type="button"
                    data-bs-target="#homeBanner"
                    data-bs-slide="next"
                >
                    <span
                        className="carousel-control-next-icon bg-dark rounded-circle"
                        aria-hidden="true"
                    />
                </button>
            </section>
            <ProductShowcase products={products} />
            <h1 id="all-products" className="h3 mb-4">
                Danh sách kính mát
            </h1>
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
