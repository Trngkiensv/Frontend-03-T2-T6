import { useEffect, useState } from "react";
import { banners as initialBanners } from "../../data/banners";
import {
  createBanner,
  deleteBannerApi,
  getBanners,
  updateBanner,
} from "../../services/bannerService";
import type { Banner } from "../../types/banner";

const BANNERS_STORAGE_KEY = "blackglasses-admin-banners";

export interface AdminBanner extends Banner {
  link: string;
  isActive: boolean;
}

function readCachedBanners(): AdminBanner[] | null {
  try {
    const raw = localStorage.getItem(BANNERS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminBanner[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function saveCachedBanners(list: AdminBanner[]) {
  localStorage.setItem(BANNERS_STORAGE_KEY, JSON.stringify(list));
}

function toAdminBanners(list: Banner[]): AdminBanner[] {
  return list.map((b, idx) => ({
    ...b,
    link: idx === 0 ? "/products" : "/products?featured=true",
    isActive: true,
  }));
}

const seedBanners: AdminBanner[] = toAdminBanners(initialBanners);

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
  const [bannerList, setBannerList] = useState<AdminBanner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<AdminBanner | null>(null);
  const [form, setForm] = useState<BannerForm>(emptyForm);
  const [deleteBanner, setDeleteBanner] = useState<AdminBanner | null>(null);

  const loadBannerList = async (forceApi = false) => {
    setIsLoading(true);
    setErrorMessage("");
    if (!forceApi) {
      const cached = readCachedBanners();
      if (cached) {
        setBannerList(cached);
        setIsLoading(false);
        return;
      }
    }
    try {
      const apiBanners = await getBanners();
      const normalized = toAdminBanners(apiBanners);
      setBannerList(normalized);
      saveCachedBanners(normalized);
    } catch {
      const fallback = readCachedBanners() ?? seedBanners;
      setBannerList(fallback);
      setErrorMessage("Không thể tải banner từ Fake API, đang hiển thị dữ liệu dự phòng.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadBannerList();
  }, []);

  function openAddModal() {
    setEditingBanner(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEditModal(banner: AdminBanner) {
    setEditingBanner(banner);
    setForm({
      title: banner.title,
      image: banner.image,
      link: banner.link,
    });
    setShowModal(true);
  }

  async function handleSaveBanner() {
    if (!form.title.trim() || !form.image.trim()) return;
    if (editingBanner) {
      const payload = {
        title: form.title.trim(),
        image: form.image.trim(),
        link: form.link.trim() || "/products",
      };
      try {
        await updateBanner(editingBanner.id, {
          title: payload.title,
          image: payload.image,
        });
      } catch {
        // Server mock có thể chỉ đọc, vẫn giữ thay đổi local
      }
      setBannerList((prev) => {
        const next = prev.map((b) =>
          b.id === editingBanner.id ? { ...b, ...payload } : b
        );
        saveCachedBanners(next);
        return next;
      });
    } else {
      const draftBanner: AdminBanner = {
        id: Date.now(),
        title: form.title.trim(),
        image: form.image.trim(),
        link: form.link.trim() || "/products",
        isActive: true,
      };
      try {
        const created = await createBanner({
          id: draftBanner.id,
          title: draftBanner.title,
          image: draftBanner.image,
        });
        draftBanner.id = created.id ?? draftBanner.id;
      } catch {
        // Giữ banner mới trong localStorage nếu mock server từ chối POST
      }
      setBannerList((prev) => {
        const next = [...prev, draftBanner];
        saveCachedBanners(next);
        return next;
      });
    }
    setForm(emptyForm);
    setEditingBanner(null);
    setShowModal(false);
  }

  function toggleBannerActive(id: number) {
    setBannerList((prev) => {
      const next = prev.map((b) =>
        b.id === id ? { ...b, isActive: !b.isActive } : b
      );
      saveCachedBanners(next);
      return next;
    });
  }

  function moveBanner(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= bannerList.length) return;
    setBannerList((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      saveCachedBanners(next);
      return next;
    });
  }

  async function handleDeleteBanner(id: number) {
    try {
      await deleteBannerApi(id);
    } catch {
      // Server mock có thể không hỗ trợ DELETE, vẫn cập nhật local
    }
    setBannerList((prev) => {
      const next = prev.filter((b) => b.id !== id);
      saveCachedBanners(next);
      return next;
    });
    setDeleteBanner(null);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Banner Slider</h4>
          <small className="text-muted">Tổng: {bannerList.length} banner</small>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => void loadBannerList(true)}
            disabled={isLoading}
          >
            {isLoading ? "Đang tải..." : "Tải lại API"}
          </button>
          <button type="button" className="btn btn-dark" onClick={openAddModal}>
            + Thêm banner
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="alert alert-warning py-2 px-3 mb-3 small" role="alert">
          {errorMessage}
        </div>
      )}

      {isLoading && (
        <div className="text-center text-muted py-5">
          Đang tải danh sách banner từ API...
        </div>
      )}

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
                <div className="mt-auto d-flex justify-content-between align-items-center gap-2">
                  <div className="form-check form-switch mb-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id={`banner-active-${banner.id}`}
                      checked={banner.isActive}
                      onChange={() => toggleBannerActive(banner.id)}
                    />
                    <label
                      className="form-check-label small"
                      htmlFor={`banner-active-${banner.id}`}
                    >
                      Hiển thị
                    </label>
                  </div>
                  <div className="d-flex gap-1">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      disabled={index === 0}
                      onClick={() => moveBanner(index, -1)}
                      title="Di chuyển lên"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      disabled={index === bannerList.length - 1}
                      onClick={() => moveBanner(index, 1)}
                      title="Di chuyển xuống"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => openEditModal(banner)}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => setDeleteBanner(banner)}
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Thêm / Chỉnh sửa banner */}
      {showModal && (
        <div
          className="modal show d-block"
          style={{ background: "rgba(0,0,0,0.4)" }}
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {editingBanner ? "Chỉnh sửa banner" : "Thêm banner mới"}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)} />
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
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Hủy
                </button>
                <button type="button" className="btn btn-dark" onClick={handleSaveBanner}>
                  {editingBanner ? "Lưu thay đổi" : "Thêm banner"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal xác nhận xóa banner */}
      {deleteBanner && (
        <div
          className="modal show d-block"
          style={{ background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content">
              <div className="modal-header border-0 pb-0">
                <h6 className="modal-title fw-bold text-danger">Xác nhận xóa</h6>
              </div>
              <div className="modal-body pt-1">
                <p className="mb-0">
                  Bạn chắc chắn muốn xóa banner <strong>"{deleteBanner.title}"</strong>?
                </p>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setDeleteBanner(null)}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDeleteBanner(deleteBanner.id)}
                >
                  Xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
