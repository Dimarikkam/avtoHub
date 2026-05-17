import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FavoriteItem {
  id: string;
  type: "part" | "store" | "service";
}

interface FavoritesState {
  items: FavoriteItem[];
  toggle: (id: string, type: FavoriteItem["type"]) => void;
  isFavorite: (id: string) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (id, type) => {
        const exists = get().items.some((i) => i.id === id);
        if (exists) {
          set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
        } else {
          set((s) => ({ items: [...s.items, { id, type }] }));
        }
      },
      isFavorite: (id) => get().items.some((i) => i.id === id),
    }),
    { name: "autohub-favorites" }
  )
);
