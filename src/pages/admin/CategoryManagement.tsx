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

export default function CategoryManagement() {
  const [categories, setCategories] = useState<Category[]>(initialCategories);

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Danh mục</h4>
          <small className="text-muted">Tổng: {categories.length} danh mục</small>
        </div>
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
    </div>
  );
}
