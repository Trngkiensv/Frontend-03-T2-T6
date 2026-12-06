import { useState } from "react";

export interface StoreInfoSettings {
  storeName: string;
  address: string;
  hotline: string;
  email: string;
  openHours: string;
}

const defaultStoreInfo: StoreInfoSettings = {
  storeName: "BLACKGLASSES",
  address: "123 Đường Demo, Phường Mẫu, TP. HCM",
  hotline: "0000 000 000",
  email: "support@blackglasses.vn",
  openHours: "08:30 - 21:30 (Thứ 2 - Chủ nhật)",
};

export default function StoreSettings() {
  const [settings, setSettings] = useState<StoreInfoSettings>(defaultStoreInfo);

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Cài đặt Cửa hàng</h4>
          <small className="text-muted">Quản lý thông tin chung và cấu hình vận hành shop</small>
        </div>
      </div>

      {/* Thông tin cửa hàng */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white py-3">
          <h6 className="fw-bold mb-0">Thông tin cửa hàng</h6>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Tên cửa hàng</label>
              <input
                type="text"
                className="form-control"
                value={settings.storeName}
                onChange={(e) => setSettings((s) => ({ ...s, storeName: e.target.value }))}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Hotline</label>
              <input
                type="text"
                className="form-control"
                value={settings.hotline}
                onChange={(e) => setSettings((s) => ({ ...s, hotline: e.target.value }))}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Email liên hệ</label>
              <input
                type="email"
                className="form-control"
                value={settings.email}
                onChange={(e) => setSettings((s) => ({ ...s, email: e.target.value }))}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Giờ mở cửa</label>
              <input
                type="text"
                className="form-control"
                value={settings.openHours}
                onChange={(e) => setSettings((s) => ({ ...s, openHours: e.target.value }))}
              />
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold">Địa chỉ cửa hàng</label>
              <input
                type="text"
                className="form-control"
                value={settings.address}
                onChange={(e) => setSettings((s) => ({ ...s, address: e.target.value }))}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
