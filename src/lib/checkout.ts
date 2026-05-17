export type DeliveryMethod = "delivery" | "pickup";
export type PaymentMethod = "card" | "sbp" | "cash";

export const DELIVERY_FEE = 299;

export interface PromoCode {
  code: string;
  label: string;
  type: "percent" | "fixed";
  value: number;
}

export const PROMO_CODES: Record<string, PromoCode> = {
  AUTO10: { code: "AUTO10", label: "−10% на заказ", type: "percent", value: 10 },
  WELCOME: { code: "WELCOME", label: "−500 ₽ на первый заказ", type: "fixed", value: 500 },
  PARTS15: { code: "PARTS15", label: "−15% на запчасти", type: "percent", value: 15 },
};

export function calcPromoDiscount(code: string, subtotal: number): number {
  const promo = PROMO_CODES[code.toUpperCase()];
  if (!promo || subtotal <= 0) return 0;

  if (promo.type === "percent") {
    return Math.round((subtotal * promo.value) / 100);
  }
  return Math.min(promo.value, subtotal);
}

export function calcDeliveryFee(method: DeliveryMethod): number {
  return method === "delivery" ? DELIVERY_FEE : 0;
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card: "Банковская карта",
  sbp: "СБП",
  cash: "Наличными при получении",
};

export const DELIVERY_LABELS: Record<DeliveryMethod, string> = {
  delivery: "Доставка курьером",
  pickup: "Самовывоз из магазина",
};
