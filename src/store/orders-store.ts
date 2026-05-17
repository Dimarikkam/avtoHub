import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order } from "@/types";

interface OrdersState {
  orders: Order[];
  addOrder: (order: Omit<Order, "id" | "created_at">) => Order;
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: [],
      addOrder: (order) => {
        const created: Order = {
          ...order,
          id: `order-${Date.now()}`,
          created_at: new Date().toISOString(),
        };
        set({ orders: [created, ...get().orders] });
        return created;
      },
    }),
    { name: "autohub-orders" }
  )
);
