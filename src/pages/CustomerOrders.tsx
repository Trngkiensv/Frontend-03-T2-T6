import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  cancelCustomerOrder,
  getOrders,
  requestOrderReturn,
} from "../services/mockApi";
import type { Order, OrderStatus } from "../types/order";
import { formatPrice } from "../utils/format";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  shipping: "Đang giao",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

export default function CustomerOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [errorMessage, setErrorMessage] = useState("");

  const loadCustomerOrders = useCallback(async () => {
    if (!user) {
      return;
    }
    try {
      setOrders((await getOrders()).filter((order) => order.userId === user.id));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Không thể tải đơn hàng"
      );
    }
  }, [user]);

  useEffect(() => {
    void loadCustomerOrders();
  }, [loadCustomerOrders]);

  const cancelOrder = async (orderId: string) => {
    try {
      setErrorMessage("");
      if (!user) {
        return;
      }
      await cancelCustomerOrder(orderId, user.id);
      await loadCustomerOrders();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Không thể hủy đơn hàng"
      );
    }
  };

  const requestReturn = async (orderId: string) => {
    try {
      setErrorMessage("");
      if (!user) {
        return;
      }
      await requestOrderReturn(orderId, user.id);
      await loadCustomerOrders();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Không thể gửi yêu cầu trả hàng"
      );
    }
  };

  return (
    <main className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Đơn hàng của tôi</h1>
          <p className="text-muted mb-0">Theo dõi và xem lại đơn hàng.</p>
        </div>
        <Link to="/account" className="btn btn-outline-dark">
          Tài khoản
        </Link>
      </div>

      {errorMessage && (
        <div className="alert alert-danger" role="alert">
          {errorMessage}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="card border-0 shadow-sm p-4 text-center">
          <p className="mb-3">Bạn chưa có đơn hàng nào.</p>
          <Link to="/" className="btn btn-dark align-self-center">
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {orders.map((order) => (
            <article key={order.id} className="card border-0 shadow-sm p-4">
              <div className="d-flex flex-wrap justify-content-between gap-2">
                <div>
                  <h2 className="h5 fw-bold mb-1">Đơn {order.id}</h2>
                  <small className="text-muted">
                    {new Date(order.createdAt).toLocaleString("vi-VN")}
                  </small>
                </div>
                <span className="badge text-bg-secondary align-self-start">
                  {STATUS_LABELS[order.status]}
                </span>
              </div>

              <hr />
              <p className="mb-1">
                <strong>Sản phẩm:</strong>{" "}
                {order.items.map((item) => `${item.name} × ${item.quantity}`).join(", ")}
              </p>
              <p className="mb-1">
                <strong>Địa chỉ:</strong> {order.address}
              </p>
              <p className="mb-1">
                <strong>Thanh toán:</strong>{" "}
                {order.paymentStatus === "paid"
                  ? "Đã thanh toán"
                  : order.paymentStatus === "refunded"
                    ? "Đã hoàn tiền"
                    : "Chưa thanh toán"}
              </p>
              <p className="fw-bold mb-3">
                Tổng tiền: {formatPrice(order.finalTotal)}
              </p>

              {order.returnStatus && order.returnStatus !== "none" && (
                <p className="small text-info">
                  Yêu cầu trả hàng:{" "}
                  {order.returnStatus === "requested"
                    ? "Đang chờ xử lý"
                    : order.returnStatus === "approved"
                      ? "Đã chấp nhận"
                      : order.returnStatus === "rejected"
                        ? "Đã từ chối"
                        : "Đã trả hàng"}
                </p>
              )}

              <div className="d-flex flex-wrap gap-2">
                {order.status === "pending" && (
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => void cancelOrder(order.id)}
                  >
                    Hủy đơn
                  </button>
                )}
                {order.status === "completed" &&
                  (!order.returnStatus ||
                    order.returnStatus === "none" ||
                    order.returnStatus === "rejected") && (
                    <button
                      type="button"
                      className="btn btn-outline-dark btn-sm"
                      onClick={() => void requestReturn(order.id)}
                    >
                      Yêu cầu trả hàng / hoàn tiền
                    </button>
                  )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
