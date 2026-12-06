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

type BannerForm = {
  title: string;
  image: string;
  link: string;
};

const emptyForm: BannerForm = {
  title: "",
  image: "",
  link: "/products",
};

export default function BannerManagement() {
  const [bannerList, setBannerList] = useState<AdminBanner[]>(seedBanners);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState<BannerForm>(emptyForm);

  function openAddModal() {
    setForm(emptyForm);
    setShowAddModal(true);
  }

  function handleAddBanner() {
    if (!form.title.trim() || !form.image.trim()) return;
    const newBanner: AdminBanner = {
      id: Date.now(),
      title: form.title.trim(),
      image: form.image.trim(),
      link: form.link.trim() || "/products",
      isActive: true,
    };
    setBannerList((prev) => [...prev, newBanner]);
    setForm(emptyForm);
    setShowAddModal(false);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Banner Slider</h4>
          <small className="text-muted">Tổng: {bannerList.length} banner</small>
        </div>
        <button type="button" className="btn btn-dark" onClick={openAddModal}>
          + Thêm banner
        </button>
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

      {/* Modal Thêm banner mới */}
      {showAddModal && (
        <div
          className="modal show d-block"
          style={{ background: "rgba(0,0,0,0.4)" }}
          onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Thêm banner mới</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)} />
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Tiêu đề banner <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="VD: Bộ sưu tập kính mát mùa hè"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    URL hình ảnh <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="https://placehold.co/1200x360..."
                    value={form.image}
                    onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Liên kết đích</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="/products"
                    value={form.link}
                    onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))}
                  />
                </div>
                {form.image.trim() && (
                  <div>
                    <small className="text-muted d-block mb-1">Xem trước ảnh:</small>
                    <img
                      src={form.image}
                      alt="Xem trước banner"
                      className="w-100 rounded border"
                      style={{ maxHeight: 140, objectFit: "cover" }}
                    />
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Hủy
                </button>
                <button type="button" className="btn btn-dark" onClick={handleAddBanner}>
                  Thêm banner
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
