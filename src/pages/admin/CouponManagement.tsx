import { useEffect, useState } from "react";
import {
  createCoupon,
  deleteCouponApi,
  getCoupons,
  isCouponExpired,
  updateCouponStatus,
  type Coupon,
  type DiscountType,
} from "../../services/couponService";
import { formatPrice } from "../../utils/format";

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
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState<CouponForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const loadCouponList = async (forceApi = false) => {
    setIsLoading(true);
    setApiNotice("");
    const result = await getCoupons(forceApi);
    setCoupons(result.coupons);
    if (result.fromFallback) {
      setApiNotice("Đang đồng bộ mã giảm giá với dữ liệu cục bộ dùng chung cho Giỏ hàng.");
    }
    setIsLoading(false);
  };

  useEffect(() => {
    void loadCouponList();
  }, []);

  async function handleAddCoupon() {
    if (!form.code.trim() || !form.expiresAt) return;
    if (form.type !== "freeship" && !form.value) return;

    const normalizedCode = form.code.toUpperCase().trim();
    if (coupons.some((c) => c.code === normalizedCode)) {
      setApiNotice(`Mã "${normalizedCode}" đã tồn tại!`);
      return;
    }

    const newCoupon: Coupon = {
      id: Date.now(),
      code: normalizedCode,
      type: form.type,
      value: form.type === "freeship" ? 0 : Number(form.value),
      minOrder: Number(form.minOrder) || 0,
      expiresAt: form.expiresAt,
      isActive: true,
    };

    await createCoupon(newCoupon);
    setCoupons((prev) => [newCoupon, ...prev]);
    setForm(emptyForm);
    setShowAddModal(false);
  }

  async function toggleStatus(coupon: Coupon) {
    const nextList = await updateCouponStatus(coupon.id, !coupon.isActive);
    setCoupons(nextList);
  }

  async function handleDelete(id: number) {
    const nextList = await deleteCouponApi(id);
    setCoupons(nextList);
    setDeleteId(null);
  }

  function renderTypeBadge(type: DiscountType) {
    if (type === "percent") return <span className="badge text-bg-info">%</span>;
    if (type === "freeship") return <span className="badge text-bg-primary">Freeship</span>;
    return <span className="badge text-bg-secondary">Cố định</span>;
  }

  function renderValue(c: Coupon) {
    if (c.type === "percent") return `${c.value}%`;
    if (c.type === "freeship") return "Miễn phí ship";
    return formatPrice(c.value);
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Mã giảm giá</h4>
          <small className="text-muted">Tổng: {coupons.length} mã (đồng bộ với Giỏ hàng)</small>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => void loadCouponList(true)}
            disabled={isLoading}
          >
            {isLoading ? "Đang tải..." : "Tải lại API"}
          </button>
          <button className="btn btn-dark" onClick={() => setShowAddModal(true)}>
            + Thêm mã giảm giá
          </button>
        </div>
      </div>

      {apiNotice && (
        <div className="alert alert-warning py-2 px-3 mb-3 small" role="alert">
          {apiNotice}
        </div>
      )}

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
                {isLoading && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">
                      Đang tải danh sách mã giảm giá...
                    </td>
                  </tr>
                )}
                {!isLoading &&
                  coupons.map((c, i) => (
                    <tr key={c.id}>
                      <td className="text-muted">{i + 1}</td>
                      <td>
                        <code className="fw-bold fs-6">{c.code}</code>
                      </td>
                      <td>{renderTypeBadge(c.type)}</td>
                      <td className="fw-semibold text-danger">{renderValue(c)}</td>
                      <td>{formatPrice(c.minOrder)}</td>
                      <td>
                        <span className={isCouponExpired(c.expiresAt) ? "text-danger" : "text-muted"}>
                          {c.expiresAt}
                          {isCouponExpired(c.expiresAt) && (
                            <span className="badge text-bg-danger ms-1">Hết hạn</span>
                          )}
                        </span>
                      </td>
                      <td>
                        <div className="form-check form-switch d-inline-block">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            checked={c.isActive}
                            disabled={isCouponExpired(c.expiresAt)}
                            onChange={() => void toggleStatus(c)}
                            title={
                              isCouponExpired(c.expiresAt)
                                ? "Mã đã hết hạn, không thể kích hoạt"
                                : "Bật/tắt mã"
                            }
                          />
                        </div>
                        <span
                          className={`badge ms-2 ${
                            c.isActive && !isCouponExpired(c.expiresAt)
                              ? "text-bg-success"
                              : "text-bg-secondary"
                          }`}
                        >
                          {isCouponExpired(c.expiresAt)
                            ? "Hết hạn"
                            : c.isActive
                              ? "Hoạt động"
                              : "Tắt"}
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
                  <label className="form-label fw-semibold">
                    Mã code <span className="text-danger">*</span>
                  </label>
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
                      onChange={(e) =>
                        setForm((f) => ({ ...f, type: e.target.value as DiscountType }))
                      }
                    >
                      <option value="percent">Phần trăm (%)</option>
                      <option value="fixed">Số tiền cố định (VND)</option>
                      <option value="freeship">Miễn phí vận chuyển</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold">
                      Giá trị giảm {form.type !== "freeship" && <span className="text-danger">*</span>}
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      disabled={form.type === "freeship"}
                      placeholder={
                        form.type === "freeship"
                          ? "Miễn phí ship"
                          : form.type === "percent"
                            ? "VD: 15"
                            : "VD: 50000"
                      }
                      value={form.type === "freeship" ? "" : form.value}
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
                  <label className="form-label fw-semibold">
                    Hạn sử dụng <span className="text-danger">*</span>
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.expiresAt}
                    onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Hủy
                </button>
                <button className="btn btn-dark" onClick={() => void handleAddCoupon()}>
                  Tạo mã
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal xác nhận xóa */}
      {deleteId !== null && (
        <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.4)" }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content">
              <div className="modal-header border-0 pb-0">
                <h6 className="modal-title fw-bold text-danger">Xác nhận xóa</h6>
              </div>
              <div className="modal-body pt-1">
                <p className="mb-0">
                  Bạn chắc chắn muốn xóa mã giảm giá này? Hành động này không thể hoàn tác.
                </p>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button className="btn btn-secondary btn-sm" onClick={() => setDeleteId(null)}>
                  Hủy
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => void handleDelete(deleteId)}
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
