import { useState } from "react";
import { Link } from "react-router-dom";
import { resetPassword } from "../services/mockApi";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Mật khẩu xác nhận không khớp");
      return;
    }

    try {
      await resetPassword(email, password);
      setMessage("Đổi mật khẩu thành công. Bạn có thể đăng nhập lại.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Không thể đổi mật khẩu"
      );
    }
  };

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-7 col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h1 className="h3 fw-bold text-center mb-3">
              Khôi phục mật khẩu
            </h1>
            <p className="small text-muted">
              Bản demo lưu tài khoản trong trình duyệt nên chưa gửi email xác
              minh. Nhập email tài khoản và đặt mật khẩu mới.
            </p>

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
                <label htmlFor="reset-email" className="form-label">
                  Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="reset-password" className="form-label">
                  Mật khẩu mới
                </label>
                <input
                  id="reset-password"
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={6}
                  required
                />
              </div>
              <div className="mb-4">
                <label htmlFor="reset-confirm-password" className="form-label">
                  Nhập lại mật khẩu mới
                </label>
                <input
                  id="reset-confirm-password"
                  type="password"
                  className="form-control"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={6}
                  required
                />
              </div>
              <button type="submit" className="btn btn-dark w-100">
                Đặt lại mật khẩu
              </button>
            </form>

            <p className="text-center mt-4 mb-0">
              <Link to="/login">Quay lại đăng nhập</Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
