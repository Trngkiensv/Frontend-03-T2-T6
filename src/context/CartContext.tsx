import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Product } from "../types/product";
import type { CartItem, AppliedCoupon } from "../types/cart";
import {
  COUPONS_UPDATED_EVENT,
  getCachedCoupons,
  getCoupons,
  isCouponExpired,
  type Coupon,
} from "../services/couponService";
import { formatPrice } from "../utils/format";

const STORAGE_KEY = "blackglasses-cart";
const FREE_SHIPPING_THRESHOLD = 1000000;
const BASE_SHIPPING_FEE = 30000;

interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  finalTotal: number;
  appliedCoupon: AppliedCoupon | null;
  availableCoupons: Coupon[];
  toastMessage: string | null;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  removeFromCart: (id: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  showToast: (msg: string) => void;
  hideToast: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>(getCachedCoupons);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getCoupons().then((res) => {
      if (active) setAvailableCoupons(res.coupons);
    });
    const syncCoupons = () => setAvailableCoupons(getCachedCoupons());
    window.addEventListener(COUPONS_UPDATED_EVENT, syncCoupons);
    return () => {
      active = false;
      window.removeEventListener(COUPONS_UPDATED_EVENT, syncCoupons);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const hideToast = () => {
    setToastMessage(null);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 2500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = (product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
    showToast(`Đã thêm "${product.name}" vào giỏ hàng!`);
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const rawShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : BASE_SHIPPING_FEE;
  const matchedCoupon = appliedCoupon
    ? availableCoupons.find((c) => c.code === appliedCoupon.code)
    : undefined;
  const isCouponFreeShip =
    appliedCoupon?.type === "freeship" ||
    matchedCoupon?.type === "freeship" ||
    appliedCoupon?.code === "FREESHIP";
  const shippingFee = isCouponFreeShip ? 0 : rawShipping;

  let discountAmount = 0;
  if (appliedCoupon) {
    if (matchedCoupon) {
      if (matchedCoupon.type === "percent") {
        discountAmount = Math.round(subtotal * (matchedCoupon.value / 100));
      } else if (matchedCoupon.type === "fixed") {
        discountAmount = Math.min(matchedCoupon.value, subtotal);
      }
    } else if (appliedCoupon.type !== "freeship") {
      discountAmount = Math.min(appliedCoupon.discount, subtotal);
    }
  }

  const finalTotal = Math.max(0, subtotal + shippingFee - discountAmount);

  const applyCoupon = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      return { success: false, message: "Vui lòng nhập mã giảm giá" };
    }

    const coupon = availableCoupons.find((c) => c.code.toUpperCase() === code);
    if (!coupon) {
      const activeHint = availableCoupons
        .filter((c) => c.isActive && !isCouponExpired(c.expiresAt))
        .map((c) => c.code)
        .slice(0, 3)
        .join(", ");
      return {
        success: false,
        message: activeHint
          ? `Mã không hợp lệ! Thử: ${activeHint}`
          : "Mã giảm giá không hợp lệ!",
      };
    }

    if (!coupon.isActive) {
      return { success: false, message: `Mã "${code}" hiện đang tạm ngưng sử dụng.` };
    }

    if (isCouponExpired(coupon.expiresAt)) {
      return { success: false, message: `Mã "${code}" đã hết hạn sử dụng.` };
    }

    if (subtotal < coupon.minOrder) {
      return {
        success: false,
        message: `Đơn tối thiểu ${formatPrice(coupon.minOrder)} để áp dụng mã "${code}".`,
      };
    }

    if (coupon.type === "percent") {
      const disc = Math.round(subtotal * (coupon.value / 100));
      setAppliedCoupon({
        code: coupon.code,
        label: `Giảm ${coupon.value}% đơn hàng`,
        discount: disc,
        type: "percent",
      });
      return { success: true, message: `Áp dụng mã giảm ${coupon.value}% thành công!` };
    }

    if (coupon.type === "freeship") {
      setAppliedCoupon({
        code: coupon.code,
        label: "Miễn phí vận chuyển",
        discount: rawShipping,
        type: "freeship",
      });
      return { success: true, message: "Áp dụng miễn phí vận chuyển thành công!" };
    }

    const fixedDisc = Math.min(coupon.value, subtotal);
    setAppliedCoupon({
      code: coupon.code,
      label: `Giảm ${formatPrice(coupon.value)}`,
      discount: fixedDisc,
      type: "fixed",
    });
    return {
      success: true,
      message: `Áp dụng mã giảm ${formatPrice(coupon.value)} thành công!`,
    };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalQuantity,
        subtotal,
        shippingFee,
        discountAmount,
        finalTotal,
        appliedCoupon,
        availableCoupons,
        toastMessage,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        showToast,
        hideToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart phải được dùng bên trong CartProvider");
  }
  return context;
}
