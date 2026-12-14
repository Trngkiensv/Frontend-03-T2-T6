import { useEffect, useState, type ChangeEvent } from "react";
import { products as initialProducts } from "../../data/products";
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "../../services/productService";
import type { Product } from "../../types/product";
import { formatPrice } from "../../utils/format";

const PRODUCTS_STORAGE_KEY = "blackglasses-admin-products";

function readCachedProducts(): Product[] | null {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function saveCachedProducts(list: Product[]) {
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(list));
}

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Không thể đọc tệp ảnh"));
    reader.onload = () => {
      const rawResult = typeof reader.result === "string" ? reader.result : "";
      if (!rawResult || file.type === "image/svg+xml" || file.size <= 150 * 1024) {
        resolve(rawResult);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawResult);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => resolve(rawResult);
      img.src = rawResult;
    };
    reader.readAsDataURL(file);
  });
}

type FilterType = "all" | "featured" | "bestSeller" | "new";

type ProductForm = {
  name: string;
  price: string;
  image: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
};

const emptyForm: ProductForm = {
  name: "",
  price: "",
  image: "",
  isFeatured: false,
  isBestSeller: false,
  isNew: false,
};

export default function ProductManagement() {
  const [productList, setProductList] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [imageError, setImageError] = useState("");
  // Xóa sản phẩm
  const [deleteId, setDeleteId] = useState<number | null>(null);
  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 5;

  const loadProductList = async (forceApi = false) => {
    setIsLoading(true);
    setErrorMessage("");
    if (!forceApi) {
      const cached = readCachedProducts();
      if (cached) {
        setProductList(cached);
        setIsLoading(false);
        return;
      }
    }
    try {
      const apiProducts = await getProducts();
      setProductList(apiProducts);
      saveCachedProducts(apiProducts);
    } catch {
      const fallback = readCachedProducts() ?? initialProducts;
      setProductList(fallback);
      setErrorMessage("Không thể tải sản phẩm từ Fake API, đang hiển thị dữ liệu dự phòng.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadProductList();
  }, []);

  const filtered = productList.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(searchValue.toLowerCase());
    const matchFilter =
      filter === "all" ||
      (filter === "featured" && p.isFeatured) ||
      (filter === "bestSeller" && p.isBestSeller) ||
      (filter === "new" && p.isNew);
    return matchSearch && matchFilter;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function openAddModal() {
    setEditingProduct(null);
    setForm(emptyForm);
    setSelectedFileName("");
    setImageError("");
    setShowModal(true);
  }

  function openEditModal(product: Product) {
    setEditingProduct(product);
    setForm({
      name: product.name,
      price: String(product.price),
      image: product.image,
      isFeatured: product.isFeatured,
      isBestSeller: product.isBestSeller,
      isNew: product.isNew,
    });
    setSelectedFileName("");
    setImageError("");
    setShowModal(true);
  }

  async function handleImageFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("Vui lòng chọn đúng tệp hình ảnh (PNG, JPG, WEBP, SVG...)");
      return;
    }
    setImageError("");
    try {
      const dataUrl = await readImageAsDataUrl(file);
      setForm((f) => ({ ...f, image: dataUrl }));
      setSelectedFileName(file.name);
    } catch {
      setImageError("Không thể đọc tệp ảnh đã chọn.");
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteProduct(id);
    } catch {
      // Server mock trên Vercel có thể không hỗ trợ DELETE, vẫn cập nhật local
    }
    setProductList((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveCachedProducts(next);
      return next;
    });
    setDeleteId(null);
  }

  async function handleSave() {
    if (!form.name.trim() || !form.price) return;
    if (editingProduct) {
      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        image: form.image.trim() || editingProduct.image,
        isFeatured: form.isFeatured,
        isBestSeller: form.isBestSeller,
        isNew: form.isNew,
      };
      try {
        await updateProduct(editingProduct.id, payload);
      } catch {
        // Giữ cập nhật local khi server mock chỉ đọc
      }
      setProductList((prev) => {
        const next = prev.map((p) =>
          p.id === editingProduct.id ? { ...p, ...payload } : p
        );
        saveCachedProducts(next);
        return next;
      });
    } else {
      const draftProduct: Product = {
        id: Date.now(),
        name: form.name.trim(),
        price: Number(form.price),
        image: form.image.trim() || `https://placehold.co/600x400?text=${encodeURIComponent(form.name.trim())}`,
        isFeatured: form.isFeatured,
        isBestSeller: form.isBestSeller,
        isNew: form.isNew,
      };
      let created = draftProduct;
      try {
        created = await createProduct(draftProduct);
      } catch {
        // Giữ dữ liệu thêm mới trong localStorage nếu mock server từ chối POST
      }
      setProductList((prev) => {
        const next = [created, ...prev];
        saveCachedProducts(next);
        return next;
      });
    }
    setShowModal(false);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Sản phẩm</h4>
          <small className="text-muted">Tổng: {productList.length} sản phẩm</small>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => void loadProductList(true)}
            disabled={isLoading}
          >
            {isLoading ? "Đang tải..." : "Tải lại API"}
          </button>
          <button className="btn btn-dark" onClick={openAddModal}>
            + Thêm sản phẩm
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="alert alert-warning py-2 px-3 mb-3 small" role="alert">
          {errorMessage}
        </div>
      )}

      {/* Thanh tìm kiếm + bộ lọc */}
      <div className="row g-2 mb-3">
        <div className="col-12 col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="Tìm theo tên sản phẩm..."
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <div className="col-12 col-md-6">
          <div className="d-flex gap-2 flex-wrap">
            {[
              { value: "all", label: "Tất cả" },
              { value: "featured", label: "Nổi bật" },
              { value: "bestSeller", label: "Bán chạy" },
              { value: "new", label: "Mới" },
            ].map((opt) => (
              <button
                key={opt.value}
                className={`btn btn-sm ${filter === opt.value ? "btn-dark" : "btn-outline-secondary"}`}
                onClick={() => {
                  setFilter(opt.value as FilterType);
                  setCurrentPage(1);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bảng danh sách */}
      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 60 }}>#</th>
                  <th style={{ width: 80 }}>Ảnh</th>
                  <th>Tên sản phẩm</th>
                  <th>Giá</th>
                  <th>Nổi bật</th>
                  <th>Bán chạy</th>
                  <th>Mới</th>
                  <th style={{ width: 140 }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">
                      Đang tải danh sách sản phẩm từ API...
                    </td>
                  </tr>
                )}
                {!isLoading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">
                      Không tìm thấy sản phẩm nào.
                    </td>
                  </tr>
                )}
                {!isLoading &&
                  paginated.map((product, index) => (
                  <tr key={product.id}>
                    <td className="text-muted">{(currentPage - 1) * PAGE_SIZE + index + 1}</td>
                    <td>
                      <img
                        src={product.image}
                        alt={product.name}
                        style={{ width: 56, height: 40, objectFit: "cover", borderRadius: 6 }}
                      />
                    </td>
                    <td className="fw-semibold">{product.name}</td>
                    <td className="text-primary fw-bold">{formatPrice(product.price)}</td>
                    <td>
                      {product.isFeatured ? (
                        <span className="badge text-bg-primary">Nổi bật</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      {product.isBestSeller ? (
                        <span className="badge text-bg-warning text-dark">Bán chạy</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      {product.isNew ? (
                        <span className="badge text-bg-success">Mới</span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => openEditModal(product)}
                      >
                        Sửa
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => setDeleteId(product.id)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Phân trang */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <small className="text-muted">
            Hiển thị {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} / {filtered.length} sản phẩm
          </small>
          <nav>
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setCurrentPage((p) => p - 1)}>‹</button>
              </li>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <li key={page} className={`page-item ${currentPage === page ? "active" : ""}`}>
                  <button className="page-link" onClick={() => setCurrentPage(page)}>{page}</button>
                </li>
              ))}
              <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => setCurrentPage((p) => p + 1)}>›</button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {/* Modal Thêm / Chỉnh sửa */}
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
                  {editingProduct ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
                </h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Tên sản phẩm <span className="text-danger">*</span></label>
                  <input
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Nhập tên sản phẩm"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Giá (VND) <span className="text-danger">*</span></label>
                  <input
                    className="form-control"
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="VD: 450000"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Hình ảnh sản phẩm (chọn từ máy tính)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={(e) => void handleImageFileChange(e)}
                  />
                  {selectedFileName && (
                    <small className="text-success d-block mt-1">
                      Đã chọn: {selectedFileName}
                    </small>
                  )}
                  {imageError && (
                    <small className="text-danger d-block mt-1">{imageError}</small>
                  )}
                  <input
                    className="form-control form-control-sm mt-2"
                    value={form.image.startsWith("data:") ? "" : form.image}
                    onChange={(e) => {
                      setSelectedFileName("");
                      setImageError("");
                      setForm((f) => ({ ...f, image: e.target.value }));
                    }}
                    placeholder="Hoặc dán URL ảnh (không bắt buộc)..."
                  />
                  {form.image && (
                    <div className="mt-2 d-flex align-items-center gap-2">
                      <img
                        src={form.image}
                        alt="Xem trước ảnh sản phẩm"
                        className="rounded border"
                        style={{ width: 72, height: 52, objectFit: "cover" }}
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => {
                          setForm((f) => ({ ...f, image: "" }));
                          setSelectedFileName("");
                        }}
                      >
                        Xóa ảnh
                      </button>
                    </div>
                  )}
                </div>
                <div className="d-flex gap-4 flex-wrap">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="isFeatured"
                      checked={form.isFeatured}
                      onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                    />
                    <label className="form-check-label" htmlFor="isFeatured">Nổi bật</label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="isBestSeller"
                      checked={form.isBestSeller}
                      onChange={(e) => setForm((f) => ({ ...f, isBestSeller: e.target.checked }))}
                    />
                    <label className="form-check-label" htmlFor="isBestSeller">Bán chạy</label>
                  </div>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="isNew"
                      checked={form.isNew}
                      onChange={(e) => setForm((f) => ({ ...f, isNew: e.target.checked }))}
                    />
                    <label className="form-check-label" htmlFor="isNew">Mới</label>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                <button className="btn btn-dark" onClick={handleSave}>
                  {editingProduct ? "Lưu thay đổi" : "Thêm sản phẩm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal xác nhận xóa */}
      {deleteId !== null && (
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
                <p className="mb-0">Bạn chắc chắn muốn xóa sản phẩm này? Hành động này không thể hoàn tác.</p>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button className="btn btn-secondary btn-sm" onClick={() => setDeleteId(null)}>Hủy</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(deleteId)}>Xóa</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
