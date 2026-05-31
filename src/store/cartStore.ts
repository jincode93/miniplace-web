import { create } from "zustand";
import type { MenuItem, CartEntry } from "@/types/domain";

interface CartState {
  entries: CartEntry[];
  addItem: (item: MenuItem) => void;
  removeItem: (itemId: number) => void;
  clear: () => void;
  subtotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  entries: [],

  addItem: (item) =>
    set((state) => {
      const existing = state.entries.find((e) => e.item.id === item.id);
      if (existing) {
        return {
          entries: state.entries.map((e) =>
            e.item.id === item.id ? { ...e, qty: e.qty + 1 } : e
          ),
        };
      }
      return { entries: [...state.entries, { item, qty: 1 }] };
    }),

  removeItem: (itemId) =>
    set((state) => {
      const existing = state.entries.find((e) => e.item.id === itemId);
      if (!existing) return state;
      if (existing.qty <= 1) {
        return { entries: state.entries.filter((e) => e.item.id !== itemId) };
      }
      return {
        entries: state.entries.map((e) =>
          e.item.id === itemId ? { ...e, qty: e.qty - 1 } : e
        ),
      };
    }),

  clear: () => set({ entries: [] }),

  subtotal: () =>
    get().entries.reduce((sum, e) => sum + e.item.price * e.qty, 0),
}));
