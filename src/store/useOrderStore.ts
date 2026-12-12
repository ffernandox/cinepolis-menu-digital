import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  productId: string;
  /** Texto tal cual lo captura el cajero. Ej: "COMBO CUATES (PARA LLEVAR)" */
  name: string;
  quantity: number;
  /** Precio unitario final ya calculado con utils/pricing.ts */
  unitPrice: number;
  /** Líneas de desglose para el ticket. Ej: "Palomitas: Para Llevar — Mitad Caramelo / Mitad Takis" */
  lines: string[];
  /** Firma para fusionar ítems idénticos */
  signature: string;
}

export type NewCartItem = Omit<CartItem, 'id' | 'quantity' | 'signature'> & {
  quantity?: number;
};

export type CartItemPatch = Partial<Omit<CartItem, 'id' | 'signature'>>;

interface OrderState {
  items: CartItem[];
  hasHydrated: boolean;
  addItem: (item: NewCartItem) => string;
  updateItem: (id: string, patch: CartItemPatch) => void;
  setQuantity: (id: string, quantity: number) => void;
  incrementItem: (id: string) => void;
  decrementItem: (id: string) => void;
  removeItem: (id: string) => void;
  clearOrder: () => void;
  getTotal: () => number;
  getItemCount: () => number;
  setHasHydrated: (value: boolean) => void;
}

const MAX_QUANTITY = 20;
const STORAGE_KEY = 'cinepolis-order-storage';

const clampQuantity = (quantity: number): number =>
  Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity)));

const buildSignature = (
  item: Pick<CartItem, 'productId' | 'name' | 'unitPrice' | 'lines'>
): string => [item.productId, item.name, item.unitPrice, ...item.lines].join('|');

const generateId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

const computeTotal = (items: CartItem[]): number =>
  items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);

const computeCount = (items: CartItem[]): number =>
  items.reduce((acc, item) => acc + item.quantity, 0);

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,

      addItem: (newItem) => {
        const quantity = clampQuantity(newItem.quantity ?? 1);
        const signature = buildSignature(newItem);
        const existing = get().items.find((item) => item.signature === signature);

        if (existing) {
          set((state) => ({
            items: state.items.map((item) =>
              item.id === existing.id
                ? { ...item, quantity: clampQuantity(item.quantity + quantity) }
                : item
            ),
          }));
          return existing.id;
        }

        const id = generateId();
        const cartItem: CartItem = {
          id,
          productId: newItem.productId,
          name: newItem.name,
          unitPrice: newItem.unitPrice,
          lines: newItem.lines,
          quantity,
          signature,
        };
        set((state) => ({ items: [...state.items, cartItem] }));
        return id;
      },

      updateItem: (id, patch) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.id !== id) return item;
            const merged: CartItem = {
              ...item,
              ...patch,
              quantity:
                patch.quantity !== undefined
                  ? clampQuantity(patch.quantity)
                  : item.quantity,
            };
            return { ...merged, signature: buildSignature(merged) };
          }),
        })),

      setQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity: clampQuantity(quantity) } : item
          ),
        }));
      },

      incrementItem: (id) => {
        const item = get().items.find((i) => i.id === id);
        if (item) get().setQuantity(id, item.quantity + 1);
      },

      decrementItem: (id) => {
        const item = get().items.find((i) => i.id === id);
        if (item) get().setQuantity(id, item.quantity - 1);
      },

      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

      clearOrder: () => set({ items: [] }),

      getTotal: () => computeTotal(get().items),

      getItemCount: () => computeCount(get().items),

      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

/** Selectores reactivos (úsalos con useOrderStore(selectTotal)) */
export const selectTotal = (state: OrderState): number => computeTotal(state.items);
export const selectItemCount = (state: OrderState): number => computeCount(state.items);