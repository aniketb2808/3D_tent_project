/**
 * Zustand store for shopping cart management
 * Handles cart state and persistence
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, CartState } from '../types';

export interface CartStore extends CartState {
  // Cart actions
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateItem: (itemId: string, updates: Partial<CartItem>) => void;
  clearCart: () => void;
  setCartId: (cartId: string) => void;
  
  // Calculations
  getTotalPrice: () => number;
  getItemCount: () => number;
}

const initialState: CartState = {
  items: [],
  cartId: '',
  createdAt: null,
  updatedAt: null,
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      addItem: (item: CartItem) => {
        set((state) => ({
          items: [...state.items, { ...item, addedAt: new Date() }],
          updatedAt: new Date(),
        }));
      },

      removeItem: (itemId: string) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== itemId),
          updatedAt: new Date(),
        }));
      },

      updateItem: (itemId: string, updates: Partial<CartItem>) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === itemId ? { ...item, ...updates } : item
          ),
          updatedAt: new Date(),
        }));
      },

      clearCart: () => {
        set({
          items: [],
          cartId: '',
          updatedAt: new Date(),
        });
      },

      setCartId: (cartId: string) => {
        set({ cartId });
      },

      getTotalPrice: () => {
        return get().items.reduce((total, item) => {
          return total + (item.pricing?.breakdown?.total || 0) * item.quantity;
        }, 0);
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: 'tent-cart-storage', // persist to localStorage
    }
  )
);

export default useCartStore;
