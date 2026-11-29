import { useState } from "react";

type DiscountType = "percent" | "fixed";

export interface Coupon {
  id: number;
  code: string;
  type: DiscountType;
  value: number;
  minOrder: number;
  expiresAt: string;
  isActive: boolean;
}

const initialCoupons: Coupon[] = [
  { id: 1, code: "SALE10", type: "percent", value: 10, minOrder: 300000, expiresAt: "2026-12-31", isActive: true },
  { id: 2, code: "GIAM50K", type: "fixed", value: 50000, minOrder: 500000, expiresAt: "2026-12-15", isActive: true },
  { id: 3, code: "VIP20", type: "percent", value: 20, minOrder: 1000000, expiresAt: "2026-11-30", isActive: false },
  { id: 4, code: "NEWUSER", type: "fixed", value: 100000, minOrder: 400000, expiresAt: "2027-01-01", isActive: true },
];

function formatPrice(value: number) {
  return value.toLocaleString("vi-VN") + "đ";
}

function isExpired(dateStr: string) {
  return new Date(dateStr) < new Date();
}

type CouponForm = {
  code: string;
  type: DiscountType;
  value: string;
  minOrder: string;
  expiresAt: string;
};

const emptyForm: CouponForm = {
  code: "",
  type: "percent",
  value: "",
  minOrder: "",
  expiresAt: "",
};

export default function CouponManagement() {
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState<CouponForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  function handleAddCoupon() {
    if (!form.code.trim() || !form.value || !form.expiresAt) return;
    const newCoupon: Coupon = {
      id: Date.now(),
      code: form.code.toUpperCase().trim(),
      type: form.type,
      value: Number(form.value),
      minOrder: Number(form.minOrder) || 0,
      expiresAt: form.expiresAt,
      isActive: true,
    };
    setCoupons((prev) => [newCoupon, ...prev]);
    setForm(emptyForm);
    setShowAddModal(false);
  }

  function toggleStatus(id: number) {
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    );
  }

  function handleDelete(id: number) {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    setDeleteId(null);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Mã giảm giá</h4>
          <small className="text-muted">Tổng: {coupons.length} mã</small>
        </div>
        <button className="btn btn-dark" onClick={() => setShowAddModal(true)}>
          + Thêm mã giảm giá
        </button>
      </div>

      {/* Bảng danh sách */}
      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Mã</th>
                  <th>Loại</th>
                  <th>Giá trị</th>
                  <th>Đơn tối thiểu</th>
                  <th>Hạn dùng</th>
                  <th>Trạng thái</th>
                  <th style={{ width: 100 }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c, i) => (
                  <tr key={c.id}>
                    <td className="text-muted">{i + 1}</td>
                    <td><code className="fw-bold fs-6">{c.code}</code></td>
                    <td>
                      <span className={`badge ${c.type === "percent" ? "text-bg-info" : "text-bg-secondary"}`}>
                        {c.type === "percent" ? "%" : "Cố định"}
                      </span>
                    </td>
                    <td className="fw-semibold text-danger">
                      {c.type === "percent" ? `${c.value}%` : formatPrice(c.value)}
                    </td>
                    <td>{formatPrice(c.minOrder)}</td>
                    <td>
                      <span className={isExpired(c.expiresAt) ? "text-danger" : "text-muted"}>
                        {c.expiresAt}
                        {isExpired(c.expiresAt) && <span className="badge text-bg-danger ms-1">Hết hạn</span>}
                      </span>
                    </td>
                    <td>
                      <div className="form-check form-switch d-inline-block">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          checked={c.isActive}
                          disabled={isExpired(c.expiresAt)}
                          onChange={() => toggleStatus(c.id)}
                          title={isExpired(c.expiresAt) ? "Mã đã hết hạn, không thể kích hoạt" : "Bật/tắt mã"}
                        />
                      </div>
                      <span className={`badge ms-2 ${c.isActive && !isExpired(c.expiresAt) ? "text-bg-success" : "text-bg-secondary"}`}>
                        {isExpired(c.expiresAt) ? "Hết hạn" : c.isActive ? "Hoạt động" : "Tắt"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => setDeleteId(c.id)}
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

      {/* Modal Thêm mới */}
      {showAddModal && (
        <div
          className="modal show d-block"
          style={{ background: "rgba(0,0,0,0.4)" }}
          onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Thêm mã giảm giá mới</h5>
                <button className="btn-close" onClick={() => setShowAddModal(false)} />
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">Mã code <span className="text-danger">*</span></label>
                  <input
                    className="form-control"
                    placeholder="VD: SUMMER2026"
                    value={form.code}
                    onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                  />
                </div>
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold">Loại giảm giá</label>
                    <select
                      className="form-select"
                      value={form.type}
                      onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as DiscountType }))}
                    >
                      <option value="percent">Phần trăm (%)</option>
                      <option value="fixed">Số tiền cố định (VND)</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold">
                      Giá trị giảm <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder={form.type === "percent" ? "VD: 15" : "VD: 50000"}
                      value={form.value}
                      onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Đơn hàng tối thiểu (VND)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="VD: 300000 (để trống nếu 0)"
                    value={form.minOrder}
                    onChange={(e) => setForm((f) => ({ ...f, minOrder: e.target.value }))}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Hạn sử dụng <span className="text-danger">*</span></label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.expiresAt}
                    onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Hủy</button>
                <button className="btn btn-dark" onClick={handleAddCoupon}>Tạo mã</button>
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
                <p className="mb-0">Bạn chắc chắn muốn xóa mã giảm giá này? Hành động này không thể hoàn tác.</p>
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
