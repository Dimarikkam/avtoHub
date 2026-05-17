import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Address {
  id: string;
  label: string;
  city: string;
  address: string;
  is_default: boolean;
}

export interface PaymentMethod {
  id: string;
  type: "card" | "sbp";
  label: string;
  last4?: string;
  is_default: boolean;
}

export interface ProfileSettings {
  pushEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  orderUpdates: boolean;
  darkMode: boolean;
}

interface ProfileState {
  addresses: Address[];
  paymentMethods: PaymentMethod[];
  settings: ProfileSettings;
  setAddresses: (addresses: Address[]) => void;
  setPaymentMethods: (methods: PaymentMethod[]) => void;
  setSettings: (patch: Partial<ProfileSettings>) => void;
  setDefaultAddress: (id: string) => void;
  setDefaultPayment: (id: string) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      addresses: [],
      paymentMethods: [],
      settings: {
        pushEnabled: true,
        emailEnabled: true,
        smsEnabled: false,
        orderUpdates: true,
        darkMode: false,
      },
      setAddresses: (addresses) => set({ addresses }),
      setPaymentMethods: (paymentMethods) => set({ paymentMethods }),
      setSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),
      setDefaultAddress: (id) =>
        set((s) => ({
          addresses: s.addresses.map((a) => ({ ...a, is_default: a.id === id })),
        })),
      setDefaultPayment: (id) =>
        set((s) => ({
          paymentMethods: s.paymentMethods.map((p) => ({
            ...p,
            is_default: p.id === id,
          })),
        })),
    }),
    { name: "autohub-profile" }
  )
);
