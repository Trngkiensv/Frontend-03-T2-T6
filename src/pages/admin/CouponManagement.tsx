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

export default function CouponManagement() {
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Quản lý Mã giảm giá</h4>
          <small className="text-muted">Tổng: {coupons.length} mã</small>
        </div>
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
                      <span className={`badge ${c.isActive && !isExpired(c.expiresAt) ? "text-bg-success" : "text-bg-secondary"}`}>
                        {c.isActive && !isExpired(c.expiresAt) ? "Đang hoạt động" : "Tắt"}
                      </span>
                    </td>
                    <td>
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
