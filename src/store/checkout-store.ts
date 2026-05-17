import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  calcDeliveryFee,
  calcPromoDiscount,
  type DeliveryMethod,
  type PaymentMethod,
  PROMO_CODES,
} from "@/lib/checkout";

interface CheckoutState {
  promoCode: string | null;
  promoError: string | null;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  applyPromo: (code: string, subtotal: number) => boolean;
  clearPromo: () => void;
  setDeliveryMethod: (method: DeliveryMethod) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  getDiscount: (subtotal: number) => number;
  getDeliveryFee: () => number;
  getTotal: (subtotal: number) => number;
  reset: () => void;
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set, get) => ({
      promoCode: null,
      promoError: null,
      deliveryMethod: "delivery",
      paymentMethod: "card",

      applyPromo: (code, subtotal) => {
        const normalized = code.trim().toUpperCase();
        if (!normalized) {
          set({ promoError: "Введите промокод", promoCode: null });
          return false;
        }
        if (!PROMO_CODES[normalized]) {
          set({ promoError: "Промокод не найден", promoCode: null });
          return false;
        }
        const discount = calcPromoDiscount(normalized, subtotal);
        if (discount <= 0) {
          set({ promoError: "Промокод не применим", promoCode: null });
          return false;
        }
        set({ promoCode: normalized, promoError: null });
        return true;
      },

      clearPromo: () => set({ promoCode: null, promoError: null }),

      setDeliveryMethod: (method) => set({ deliveryMethod: method }),
      setPaymentMethod: (method) => set({ paymentMethod: method }),

      getDiscount: (subtotal) => {
        const { promoCode } = get();
        if (!promoCode) return 0;
        return calcPromoDiscount(promoCode, subtotal);
      },

      getDeliveryFee: () => calcDeliveryFee(get().deliveryMethod),

      getTotal: (subtotal) => {
        const discount = get().getDiscount(subtotal);
        const delivery = get().getDeliveryFee();
        return Math.max(0, subtotal - discount + delivery);
      },

      reset: () =>
        set({
          promoCode: null,
          promoError: null,
          deliveryMethod: "delivery",
          paymentMethod: "card",
        }),
    }),
    { name: "autohub-checkout" }
  )
);
