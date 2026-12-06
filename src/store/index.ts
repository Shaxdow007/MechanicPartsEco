import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, VehicleSelection } from '@/types';

interface GarageState {
  vehicle: VehicleSelection | null;
  setVehicle: (v: VehicleSelection) => void;
  clear: () => void;
}

export const useGarage = create<GarageState>()(
  persist(
    (set) => ({
      vehicle: null,
      setVehicle: (vehicle) => set({ vehicle }),
      clear: () => set({ vehicle: null }),
    }),
    { name: 'apm.garage' }
  )
);

interface CartState {
  items: CartItem[];
  add: (id: number, qty?: number) => void;
  setQty: (id: number, qty: number) => void;
  remove: (id: number) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (id, qty = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.id === id);
          if (existing) {
            return {
              items: state.items.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)),
            };
          }
          return { items: [...state.items, { id, qty }] };
        }),
      setQty: (id, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.id !== id)
              : state.items.map((i) => (i.id === id ? { ...i, qty } : i)),
        })),
      remove: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'apm.cart' }
  )
);
