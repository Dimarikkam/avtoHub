import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Part, Store } from "@/types";

interface CartState {
  items: CartItem[];
  addItem: (part: Part, store: Store, quantity?: number) => void;
  removeItem: (partId: string) => void;
  updateQuantity: (partId: string, quantity: number) => void;
  clearCart: () => void;
  total: () => number;
  itemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (part, store, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.part.id === part.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.part.id === part.id
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
            };
          }
          return { items: [...state.items, { part, store, quantity }] };
        });
      },
      removeItem: (partId) =>
        set((state) => ({
          items: state.items.filter((i) => i.part.id !== partId),
        })),
      updateQuantity: (partId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(partId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.part.id === partId ? { ...i, quantity } : i
          ),
        }));
      },
      clearCart: () => set({ items: [] }),
      total: () =>
        get().items.reduce((sum, i) => sum + i.part.price * i.quantity, 0),
      itemCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: "autohub-cart" }
  )
);
