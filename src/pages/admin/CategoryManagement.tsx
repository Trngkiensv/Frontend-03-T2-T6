import { useState } from "react";

export interface Category {
  id: number;
  name: string;
  slug: string;
  productCount: number;
}

const initialCategories: Category[] = [
  { id: 1, name: "Kính râm", slug: "kinh-ram", productCount: 12 },
  { id: 2, name: "Kính cận", slug: "kinh-can", productCount: 8 },
  { id: 3, name: "Kính thể thao", slug: "kinh-the-thao", productCount: 5 },
  { id: 4, name: "Kính thời trang", slug: "kinh-thoi-trang", productCount: 10 },
  { id: 5, name: "Kính trẻ em", slug: "kinh-tre-em", productCount: 3 },
];

function generateSlug(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export default function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [deleteCat, setDeleteCat] = useState<Category | null>(null);

  function openAddModal() {
    setEditingCategory(null);
    setName("");
    setSlug("");
    setShowModal(true);
  }

  function openEditModal(cat: Category) {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setShowModal(true);
  }

  function handleNameChange(val: string) {
    setName(val);
    if (!editingCategory) {
      setSlug(generateSlug(val));
    }
  }

  function handleSave() {
    if (!name.trim()) return;
    if (editingCategory) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingCategory.id
            ? { ...c, name: name.trim(), slug: slug || generateSlug(name) }
            : c
        )
      );
    } else {
      const newCategory: Category = {
        id: Date.now(),
        name: name.trim(),
        slug: slug || generateSlug(name),
        productCount: 0,
      };
      setCategories((prev) => [...prev, newCategory]);
    }
    setShowModal(false);
  }

  function handleDeleteCategory(id: number) {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setDeleteCat(null);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Danh mục</h4>
          <small className="text-muted">Tổng: {categories.length} danh mục</small>
        </div>
        <button className="btn btn-dark" onClick={openAddModal}>
          + Thêm danh mục
        </button>
      </div>

      {/* Bảng danh sách */}
      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 50 }}>#</th>
                  <th>Tên danh mục</th>
                  <th>Slug</th>
                  <th>Số sản phẩm</th>
                  <th style={{ width: 160 }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat, i) => (
                  <tr key={cat.id}>
                    <td className="text-muted">{i + 1}</td>
                    <td className="fw-semibold">{cat.name}</td>
                    <td><code className="text-muted">{cat.slug}</code></td>
                    <td>
                      <span className="badge text-bg-light border text-dark">{cat.productCount} sản phẩm</span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => openEditModal(cat)}
                      >
                        Sửa
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => setDeleteCat(cat)}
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

      {/* Modal Thêm mới / Chỉnh sửa danh mục */}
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
                  {editingCategory ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
                </h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Tên danh mục <span className="text-danger">*</span></label>
                  <input
                    className="form-control"
                    placeholder="VD: Kính chống ánh sáng xanh"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Đường dẫn (Slug)</label>
                  <input
                    className="form-control"
                    placeholder="kinh-chong-anh-sang-xanh"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                  />
                  <small className="text-muted">Slug được tự động tạo theo tên danh mục.</small>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                <button className="btn btn-dark" onClick={handleSave}>
                  {editingCategory ? "Lưu thay đổi" : "Thêm danh mục"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal xác nhận xóa danh mục */}
      {deleteCat !== null && (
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
                <p className="mb-1">
                  Xóa danh mục <strong>"{deleteCat.name}"</strong>?
                </p>
                {deleteCat.productCount > 0 && (
                  <div className="alert alert-warning py-1 px-2 small mb-0 mt-2">
                    ⚠️ Danh mục đang có <strong>{deleteCat.productCount}</strong> sản phẩm liên kết!
                  </div>
                )}
              </div>
              <div className="modal-footer border-0 pt-0">
                <button className="btn btn-secondary btn-sm" onClick={() => setDeleteCat(null)}>
                  Hủy
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDeleteCategory(deleteCat.id)}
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
