import { create } from "zustand";
import type { User } from "@/types";

const DEMO_USER: User = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "demo@autohub.local",
  full_name: "Demo Partner",
  phone: null,
  avatar_url: null,
  role: "store_owner",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  loginDemo: () => void;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<User, "full_name" | "email" | "phone">>) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  loginDemo: () => set({ user: DEMO_USER, isAuthenticated: true }),
  logout: () => set({ user: null, isAuthenticated: false }),
  updateProfile: (patch) =>
    set((s) =>
      s.user
        ? {
            user: {
              ...s.user,
              ...patch,
              updated_at: new Date().toISOString(),
            },
          }
        : s
    ),
}));
