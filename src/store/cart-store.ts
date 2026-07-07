import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartStoreItem {
  productId: string;
  sku: string;
  qty: number;
}

interface CartState {
  items: CartStoreItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartStoreItem, "qty"> & { qty?: number }) => void;
  removeItem: (sku: string) => void;
  updateQty: (sku: string, qty: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
  openCart: () => void;
  closeCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.sku === item.sku);
          const nextItems = existing
            ? state.items.map((i) =>
                i.sku === item.sku
                  ? { ...i, qty: i.qty + (item.qty ?? 1) }
                  : i
              )
            : [
                ...state.items,
                { productId: item.productId, sku: item.sku, qty: item.qty ?? 1 },
              ];
          return { items: nextItems, isOpen: true }; // Open cart automatically on add
        }),

      removeItem: (sku) =>
        set((state) => ({
          items: state.items.filter((i) => i.sku !== sku),
        })),

      updateQty: (sku, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.sku !== sku)
              : state.items.map((i) =>
                  i.sku === sku ? { ...i, qty } : i
                ),
        })),

      clearCart: () => set({ items: [] }),

      getItemCount: () =>
        get().items.reduce((sum, item) => sum + item.qty, 0),

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
    }),
    {
      name: "protein-plus-cart",
      // Exclude isOpen from persisted storage
      partialize: (state) => ({
        items: state.items,
      }),
    }
  )
);
