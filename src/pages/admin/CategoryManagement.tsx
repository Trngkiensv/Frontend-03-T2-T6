import { useEffect, useState } from "react";
import {
  createCategory,
  deleteCategoryApi,
  getCategories,
  updateCategory,
  type Category,
} from "../../services/categoryService";

const CATEGORY_GROUPS = ["Giới tính", "Kiểu dáng", "Loại gọng", "Thương hiệu"];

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
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("all");

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [group, setGroup] = useState(CATEGORY_GROUPS[0]);
  const [deleteCat, setDeleteCat] = useState<Category | null>(null);

  const loadCategoryList = async (forceApi = false) => {
    setIsLoading(true);
    setApiNotice("");
    const result = await getCategories(forceApi);
    setCategories(result.categories);
    if (result.fromFallback) {
      setApiNotice(
        "Đang đồng bộ danh mục từ cấu trúc chuẩn của cửa hàng và đếm sản phẩm từ API /products."
      );
    }
    setIsLoading(false);
  };

  useEffect(() => {
    void loadCategoryList();
  }, []);

  const filteredCategories =
    groupFilter === "all"
      ? categories
      : categories.filter((c) => c.group === groupFilter);

  function openAddModal() {
    setEditingCategory(null);
    setName("");
    setSlug("");
    setGroup(CATEGORY_GROUPS[0]);
    setShowModal(true);
  }

  function openEditModal(cat: Category) {
    setEditingCategory(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setGroup(cat.group || CATEGORY_GROUPS[0]);
    setShowModal(true);
  }

  function handleNameChange(val: string) {
    setName(val);
    if (!editingCategory) {
      setSlug(generateSlug(val));
    }
  }

  async function handleSave() {
    if (!name.trim()) return;
    const finalSlug = slug.trim() || generateSlug(name);

    if (editingCategory) {
      const nextList = await updateCategory(editingCategory.id, {
        name: name.trim(),
        slug: finalSlug,
        group,
      });
      setCategories(nextList);
    } else {
      const newCategory: Category = {
        id: Date.now(),
        name: name.trim(),
        slug: finalSlug,
        group,
        productCount: 0,
      };
      await createCategory(newCategory);
      setCategories((prev) => [...prev, newCategory]);
    }
    setShowModal(false);
  }

  async function handleDeleteCategory(id: number) {
    const nextList = await deleteCategoryApi(id);
    setCategories(nextList);
    setDeleteCat(null);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Danh mục</h4>
          <small className="text-muted">
            Tổng: {categories.length} danh mục (đồng bộ với bộ lọc cửa hàng)
          </small>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => void loadCategoryList(true)}
            disabled={isLoading}
          >
            {isLoading ? "Đang tải..." : "Tải lại API"}
          </button>
          <button className="btn btn-dark" onClick={openAddModal}>
            + Thêm danh mục
          </button>
        </div>
      </div>

      {apiNotice && (
        <div className="alert alert-warning py-2 px-3 mb-3 small" role="alert">
          {apiNotice}
        </div>
      )}

      {/* Bộ lọc theo nhóm danh mục */}
      <div className="d-flex gap-2 flex-wrap mb-3">
        <button
          type="button"
          className={`btn btn-sm ${groupFilter === "all" ? "btn-dark" : "btn-outline-secondary"}`}
          onClick={() => setGroupFilter("all")}
        >
          Tất cả ({categories.length})
        </button>
        {CATEGORY_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            className={`btn btn-sm ${groupFilter === g ? "btn-dark" : "btn-outline-secondary"}`}
            onClick={() => setGroupFilter(g)}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Bảng danh sách */}
      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: 50 }}>#</th>
                  <th>Nhóm</th>
                  <th>Tên danh mục</th>
                  <th>Slug</th>
                  <th>Số sản phẩm</th>
                  <th style={{ width: 160 }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-4">
                      Đang tải danh mục và số lượng sản phẩm từ API...
                    </td>
                  </tr>
                )}
                {!isLoading &&
                  filteredCategories.map((cat, i) => (
                    <tr key={cat.id}>
                      <td className="text-muted">{i + 1}</td>
                      <td>
                        <span className="badge text-bg-secondary">{cat.group}</span>
                      </td>
                      <td className="fw-semibold">{cat.name}</td>
                      <td>
                        <code className="text-muted">{cat.slug}</code>
                      </td>
                      <td>
                        <span className="badge text-bg-light border text-dark">
                          {cat.productCount} sản phẩm
                        </span>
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
                  <label className="form-label fw-semibold">Nhóm danh mục</label>
                  <select
                    className="form-select"
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                  >
                    {CATEGORY_GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Tên danh mục <span className="text-danger">*</span>
                  </label>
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
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Hủy
                </button>
                <button className="btn btn-dark" onClick={() => void handleSave()}>
                  {editingCategory ? "Lưu thay đổi" : "Thêm danh mục"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal xác nhận xóa danh mục */}
      {deleteCat !== null && (
        <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.4)" }}>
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
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setDeleteCat(null)}
                >
                  Hủy
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => void handleDeleteCategory(deleteCat.id)}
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
