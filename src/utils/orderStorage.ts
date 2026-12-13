import type {
  Order,
  OrderStatus,
  PaymentStatus,
  ReturnStatus,
} from "../types/order";
import { initialOrders } from "../data/initialOrders";


const ORDERS_KEY = "blackglasses-orders";

export function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(initialOrders));
      return initialOrders;
    }
    const orders = JSON.parse(raw) as Order[];
    if (!Array.isArray(orders)) {
      throw new Error("Dữ liệu đơn hàng không hợp lệ");
    }
    return orders.map((order) => ({
      ...order,
      paymentStatus: order.paymentStatus ?? "pending",
      returnStatus: order.returnStatus ?? "none",
    }));
  } catch {
    return initialOrders;
  }
}

export function saveOrders(orders: Order[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function addOrder(newOrder: Order): void {
  const current = loadOrders();
  const updated = [newOrder, ...current];
  saveOrders(updated);
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Order {
  const orders = loadOrders();
  const orderIndex = orders.findIndex(
    (order) => order.id === orderId
  );

  if (orderIndex === -1) {
    throw new Error("Không tìm thấy đơn hàng");
  }

  const updatedOrder: Order = {
    ...orders[orderIndex],
    status,
  };

  orders[orderIndex] = updatedOrder;
  saveOrders(orders);

  return updatedOrder;
}

export function updateOrderDetails(
  orderId: string,
  changes: {
    paymentStatus?: PaymentStatus;
    returnStatus?: ReturnStatus;
  }
): Order {
  const orders = loadOrders();
  const orderIndex = orders.findIndex((order) => order.id === orderId);

  if (orderIndex === -1) {
    throw new Error("Không tìm thấy đơn hàng");
  }

  const updatedOrder = { ...orders[orderIndex], ...changes };
  orders[orderIndex] = updatedOrder;
  saveOrders(orders);
  return updatedOrder;
}

export function updateOrderReturnStatus(
  orderId: string,
  returnStatus: ReturnStatus
): Order {
  const orders = loadOrders();
  const orderIndex = orders.findIndex((order) => order.id === orderId);

  if (orderIndex === -1) {
    throw new Error("Không tìm thấy đơn hàng");
  }

  const updatedOrder = { ...orders[orderIndex], returnStatus };
  orders[orderIndex] = updatedOrder;
  saveOrders(orders);
  return updatedOrder;
}