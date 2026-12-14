import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { changePassword } from "../services/mockApi";
import { products } from "../data/products";
import {
  getFavoriteProductIds,
  removeFavoriteProduct,
} from "../utils/favoriteStorage";

export default function Account() {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [addresses, setAddresses] = useState<string[]>(
    user?.addresses ?? (user?.address ? [user.address] : [])
  );
  const [newAddress, setNewAddress] = useState("");
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (!user) {
      return;
    }
    setFullName(user.fullName);
    setPhone(user.phone);
    setAddress(user.address);
    setAddresses(user.addresses ?? (user.address ? [user.address] : []));
    setFavoriteIds(getFavoriteProductIds(user.id));
  }, [user]);

  if (!user) {
    return null;
  }

  const addAddress = () => {
    const value = newAddress.trim();
    if (!value) {
      return;
    }
    if (!addresses.includes(value)) {
      setAddresses((current) => [...current, value]);
    }
    if (!address) {
      setAddress(value);
    }
    setNewAddress("");
  };

  const removeAddress = (value: string) => {
    const updated = addresses.filter((item) => item !== value);
    setAddresses(updated);
    if (address === value) {
      setAddress(updated[0] ?? "");
    }
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const savedAddresses =
        address.trim() && !addresses.includes(address.trim())
          ? [...addresses, address.trim()]
          : addresses;
      setAddresses(savedAddresses);
      await updateProfile({
        fullName,
        phone,
        address: address.trim(),
        addresses: savedAddresses,
      });
      setMessage("Cập nhật thông tin thành công");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Không thể cập nhật thông tin"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangePassword = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordError("");
    if (newPassword !== confirmPassword) {
      setPasswordError("Mật khẩu xác nhận không khớp");
      return;
    }
    try {
      await changePassword(user.id, currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Đổi mật khẩu thành công");
    } catch (error) {
      setPasswordError(
        error instanceof Error ? error.message : "Không thể đổi mật khẩu"
      );
    }
  };

  const handleRemoveFavorite = (productId: number) => {
    setFavoriteIds(removeFavoriteProduct(user.id, productId));
  };

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h1 className="h3 fw-bold mb-1">Tài khoản của tôi</h1>
              <p className="text-muted mb-1">{user.email}</p>
              <span
                className={`badge ${
                  user.role === "Admin"
                    ? "text-bg-danger"
                    : "text-bg-secondary"
                }`}
              >
                {user.role}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-outline-danger"
              onClick={handleLogout}
            >
              Đăng xuất
            </button>
          </div>

          <div className="mb-4">
            <Link to="/account/orders" className="btn btn-outline-dark">
              Xem lịch sử và theo dõi đơn hàng
            </Link>
          </div>

          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h2 className="h5 fw-bold mb-4">
              Thông tin cá nhân
            </h2>

            {message && (
              <div className="alert alert-success" role="alert">
                {message}
              </div>
            )}

            {errorMessage && (
              <div className="alert alert-danger" role="alert">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="account-name" className="form-label">
                  Họ và tên
                </label>
                <input
                  id="account-name"
                  type="text"
                  className="form-control"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="account-email" className="form-label">
                  Email
                </label>
                <input
                  id="account-email"
                  type="email"
                  className="form-control"
                  value={user.email}
                  disabled
                />
              </div>

              <div className="mb-3">
                <label htmlFor="account-role" className="form-label">
                  Vai trò
                </label>
                <input
                  id="account-role"
                  type="text"
                  className="form-control"
                  value={user.role}
                  disabled
                />
              </div>

              <div className="mb-3">
                <label htmlFor="account-phone" className="form-label">
                  Số điện thoại
                </label>
                <input
                  id="account-phone"
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </div>

              <div className="mb-4">
                <label htmlFor="account-address" className="form-label">
                  Địa chỉ mặc định
                </label>
                <textarea
                  id="account-address"
                  className="form-control"
                  rows={3}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                />
              </div>

              <div className="mb-4">
                <h3 className="h6 fw-bold">Địa chỉ giao hàng đã lưu</h3>
                {addresses.length === 0 && (
                  <p className="small text-muted">Chưa có địa chỉ nào.</p>
                )}
                {addresses.map((savedAddress) => (
                  <div
                    key={savedAddress}
                    className="d-flex align-items-center gap-2 mb-2"
                  >
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        address === savedAddress
                          ? "btn-dark"
                          : "btn-outline-secondary"
                      }`}
                      onClick={() => setAddress(savedAddress)}
                    >
                      {address === savedAddress
                        ? "Mặc định"
                        : "Đặt mặc định"}
                    </button>
                    <span className="flex-grow-1">{savedAddress}</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => removeAddress(savedAddress)}
                      aria-label={`Xóa địa chỉ ${savedAddress}`}
                    >
                      Xóa
                    </button>
                  </div>
                ))}
                <div className="input-group mt-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Nhập địa chỉ giao hàng mới"
                    value={newAddress}
                    onChange={(event) => setNewAddress(event.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-dark"
                    onClick={addAddress}
                  >
                    Thêm địa chỉ
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-dark"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </form>
          </div>

          <div className="card border-0 shadow-sm rounded-4 p-4 mt-4">
            <h2 className="h5 fw-bold mb-3">Đổi mật khẩu</h2>
            {passwordMessage && (
              <div className="alert alert-success" role="alert">
                {passwordMessage}
              </div>
            )}
            {passwordError && (
              <div className="alert alert-danger" role="alert">
                {passwordError}
              </div>
            )}
            <form onSubmit={handleChangePassword}>
              {user.authProvider !== "google" && (
                <div className="mb-3">
                  <label htmlFor="current-password" className="form-label">
                    Mật khẩu hiện tại
                  </label>
                  <input
                    id="current-password"
                    type="password"
                    className="form-control"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    required
                  />
                </div>
              )}
              <div className="mb-3">
                <label htmlFor="new-password" className="form-label">
                  Mật khẩu mới
                </label>
                <input
                  id="new-password"
                  type="password"
                  className="form-control"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  minLength={6}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="confirm-new-password" className="form-label">
                  Nhập lại mật khẩu mới
                </label>
                <input
                  id="confirm-new-password"
                  type="password"
                  className="form-control"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={6}
                  required
                />
              </div>
              <button type="submit" className="btn btn-dark">
                Cập nhật mật khẩu
              </button>
            </form>
          </div>

          <div className="card border-0 shadow-sm rounded-4 p-4 mt-4">
            <h2 className="h5 fw-bold mb-3">Sản phẩm yêu thích</h2>
            {favoriteIds.length === 0 ? (
              <p className="text-muted mb-0">
                Chưa có sản phẩm yêu thích. Bạn có thể thêm sản phẩm từ trang
                chi tiết.
              </p>
            ) : (
              <div className="row g-3">
                {favoriteIds.map((id) => {
                  const product = products.find((item) => item.id === id);
                  if (!product) {
                    return null;
                  }
                  return (
                    <div className="col-12 col-md-6" key={product.id}>
                      <div className="border rounded-3 p-3 d-flex gap-3 align-items-center">
                        <img
                          src={product.image}
                          alt={product.name}
                          width={64}
                          height={64}
                          className="object-fit-contain"
                        />
                        <Link
                          to={`/products/${product.id}`}
                          className="flex-grow-1 text-decoration-none"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleRemoveFavorite(product.id)}
                        >
                          Bỏ thích
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}