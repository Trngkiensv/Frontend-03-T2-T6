import { useState } from "react";
import { banners as initialBanners } from "../../data/banners";
import type { Banner } from "../../types/banner";

export interface AdminBanner extends Banner {
  link: string;
  isActive: boolean;
}

const seedBanners: AdminBanner[] = initialBanners.map((b, idx) => ({
  ...b,
  link: idx === 0 ? "/products" : "/products?featured=true",
  isActive: true,
}));

export default function BannerManagement() {
  const [bannerList] = useState<AdminBanner[]>(seedBanners);

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Banner Slider</h4>
          <small className="text-muted">Tổng: {bannerList.length} banner</small>
        </div>
      </div>

      <div className="row g-3">
        {bannerList.map((banner, index) => (
          <div key={banner.id} className="col-12 col-md-6 col-xl-4">
            <div className="card h-100 shadow-sm border-0 overflow-hidden">
              <div className="position-relative bg-light" style={{ height: 170 }}>
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-100 h-100"
                  style={{ objectFit: "cover" }}
                />
                <span className="badge text-bg-dark position-absolute top-0 start-0 m-2">
                  Vị trí #{index + 1}
                </span>
                <span
                  className={`badge position-absolute top-0 end-0 m-2 ${
                    banner.isActive ? "text-bg-success" : "text-bg-secondary"
                  }`}
                >
                  {banner.isActive ? "Đang hiển thị" : "Đang ẩn"}
                </span>
              </div>
              <div className="card-body d-flex flex-column">
                <h6 className="fw-bold mb-1">{banner.title}</h6>
                <small className="text-muted text-truncate mb-3">
                  Đích: <code>{banner.link}</code>
                </small>
                <div className="mt-auto d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-sm btn-outline-primary" disabled>
                    Sửa
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-danger" disabled>
                    Xóa
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
