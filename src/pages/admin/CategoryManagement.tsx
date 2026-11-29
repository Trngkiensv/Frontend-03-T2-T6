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
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  function handleNameChange(val: string) {
    setName(val);
    setSlug(generateSlug(val));
  }

  function handleAddCategory() {
    if (!name.trim()) return;
    const newCategory: Category = {
      id: Date.now(),
      name: name.trim(),
      slug: slug || generateSlug(name),
      productCount: 0,
    };
    setCategories((prev) => [...prev, newCategory]);
    setName("");
    setSlug("");
    setShowAddModal(false);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Danh mục</h4>
          <small className="text-muted">Tổng: {categories.length} danh mục</small>
        </div>
        <button className="btn btn-dark" onClick={() => setShowAddModal(true)}>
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
                      <button className="btn btn-sm btn-outline-primary me-1">Sửa</button>
                      <button className="btn btn-sm btn-outline-danger">Xóa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Thêm mới danh mục */}
      {showAddModal && (
        <div
          className="modal show d-block"
          style={{ background: "rgba(0,0,0,0.4)" }}
          onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Thêm danh mục mới</h5>
                <button className="btn-close" onClick={() => setShowAddModal(false)} />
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
                <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Hủy</button>
                <button className="btn btn-dark" onClick={handleAddCategory}>Thêm danh mục</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
