import { useEffect, useState, type FormEvent } from "react";
import {
  defaultStoreSettings,
  getStoreSettings,
  resetStoreSettings,
  saveStoreSettings,
  type StoreSettingsData,
} from "../../services/settingsService";
import { formatPrice } from "../../utils/format";

export default function StoreSettings() {
  const [settings, setSettings] = useState<StoreSettingsData>(defaultStoreSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [apiNotice, setApiNotice] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadSettings = async (forceApi = false) => {
    setIsLoading(true);
    setApiNotice("");
    const result = await getStoreSettings(forceApi);
    setSettings(result.settings);
    if (result.fromFallback) {
      setApiNotice(
        "Đang đồng bộ cấu hình cửa hàng với dữ liệu mặc định & localStorage (dùng chung cho Footer và Giỏ hàng)."
      );
    }
    setIsLoading(false);
  };

  useEffect(() => {
    void loadSettings();
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    await saveStoreSettings(settings);
    setIsSaving(false);
    setStatusMessage("Đã lưu và đồng bộ cài đặt cửa hàng thành công!");
    setTimeout(() => setStatusMessage(null), 3000);
  }

  async function handleReset() {
    setIsSaving(true);
    const defaults = await resetStoreSettings();
    setSettings(defaults);
    setIsSaving(false);
    setStatusMessage("Đã khôi phục cài đặt mặc định.");
    setTimeout(() => setStatusMessage(null), 3000);
  }

  return (
    <form className="container-fluid py-4" onSubmit={(e) => void handleSave(e)}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-0">Cài đặt Cửa hàng</h4>
          <small className="text-muted">
            Quản lý thông tin chung và cấu hình vận hành shop (đồng bộ Footer & Giỏ hàng)
          </small>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => void loadSettings(true)}
            disabled={isLoading || isSaving}
          >
            {isLoading ? "Đang tải..." : "Tải lại API"}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => void handleReset()}
            disabled={isLoading || isSaving}
          >
            Khôi phục mặc định
          </button>
          <button type="submit" className="btn btn-dark" disabled={isLoading || isSaving}>
            {isSaving ? "Đang lưu..." : "Lưu cài đặt"}
          </button>
        </div>
      </div>

      {apiNotice && (
        <div className="alert alert-warning py-2 px-3 mb-3 small" role="alert">
          {apiNotice}
        </div>
      )}

      {statusMessage && (
        <div className="alert alert-success d-flex justify-content-between align-items-center py-2 mb-4">
          <span>✓ {statusMessage}</span>
          <button
            type="button"
            className="btn-close btn-sm"
            onClick={() => setStatusMessage(null)}
            aria-label="Đóng"
          />
        </div>
      )}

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

      {/* Chính sách giao hàng */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white py-3">
          <h6 className="fw-bold mb-0">Chính sách giao hàng</h6>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Phí vận chuyển mặc định (VND)</label>
              <input
                type="number"
                min={0}
                className="form-control"
                value={settings.shippingFee}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, shippingFee: Number(e.target.value) || 0 }))
                }
              />
              <small className="text-muted">Hiện tại: {formatPrice(settings.shippingFee)}</small>
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Miễn phí ship cho đơn từ (VND)</label>
              <input
                type="number"
                min={0}
                className="form-control"
                value={settings.freeShippingThreshold}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    freeShippingThreshold: Number(e.target.value) || 0,
                  }))
                }
              />
              <small className="text-muted">
                Áp dụng từ: {formatPrice(settings.freeShippingThreshold)}
              </small>
            </div>
            <div className="col-12 col-md-8">
              <label className="form-label fw-semibold">Ghi chú thời gian giao hàng</label>
              <input
                type="text"
                className="form-control"
                value={settings.deliveryNote}
                onChange={(e) => setSettings((s) => ({ ...s, deliveryNote: e.target.value }))}
              />
            </div>
            <div className="col-12 col-md-4 d-flex align-items-end">
              <div className="form-check form-switch mb-2">
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="enableCod"
                  checked={settings.enableCod}
                  onChange={(e) => setSettings((s) => ({ ...s, enableCod: e.target.checked }))}
                />
                <label className="form-check-label fw-semibold" htmlFor="enableCod">
                  Cho phép thanh toán khi nhận hàng (COD)
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mạng xã hội */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white py-3">
          <h6 className="fw-bold mb-0">Liên kết mạng xã hội</h6>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Facebook URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://facebook.com/..."
                value={settings.facebookUrl}
                onChange={(e) => setSettings((s) => ({ ...s, facebookUrl: e.target.value }))}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Instagram URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://instagram.com/..."
                value={settings.instagramUrl}
                onChange={(e) => setSettings((s) => ({ ...s, instagramUrl: e.target.value }))}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">TikTok URL</label>
              <input
                type="url"
                className="form-control"
                placeholder="https://tiktok.com/@..."
                value={settings.tiktokUrl}
                onChange={(e) => setSettings((s) => ({ ...s, tiktokUrl: e.target.value }))}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label fw-semibold">Số Zalo hỗ trợ</label>
              <input
                type="text"
                className="form-control"
                placeholder="09xx xxx xxx"
                value={settings.zaloPhone}
                onChange={(e) => setSettings((s) => ({ ...s, zaloPhone: e.target.value }))}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => void handleReset()}
          disabled={isLoading || isSaving}
        >
          Khôi phục mặc định
        </button>
        <button type="submit" className="btn btn-dark" disabled={isLoading || isSaving}>
          {isSaving ? "Đang lưu..." : "Lưu cài đặt"}
        </button>
      </div>
    </form>
  );
}
