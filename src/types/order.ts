import type { CartItem } from "./cart";

export type OrderStatus = "pending" | "shipping" | "completed" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "refunded";
export type ReturnStatus = "none" | "requested" | "approved" | "rejected" | "returned";

export interface Order {
  id: string;
  userId?: string;
  fullName: string;
  phone: string;
  address: string;
  note?: string;
  paymentMethod: "cod" | "banking";
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  finalTotal: number;
  status: OrderStatus;
  paymentStatus?: PaymentStatus;
  returnStatus?: ReturnStatus;
  createdAt: string;
}
