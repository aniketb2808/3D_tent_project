/**
 * Cart Store Tests
 */

import { renderHook, act } from '@testing-library/react';
import { useCartStore } from './cartStore';
import type { CartItem } from '../types';

describe('cartStore', () => {
  beforeEach(() => {
    // Clear store before each test
    act(() => {
      useCartStore.setState({ items: [], cartId: '', updatedAt: null });
    });
  });

  const mockCartItem: CartItem = {
    id: 'item-1',
    productId: 'product-1',
    variantId: 'variant-1',
    quantity: 1,
    customization: {
      id: 'config-1',
      productId: 'product-1',
      variantId: 'variant-1',
      colors: {},
      elements: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    pricing: {
      configuration: {} as any,
      breakdown: {
        basePrice: 100,
        customizationCosts: {},
        subtotal: 100,
        total: 100,
      },
    },
  };

  describe('addItem', () => {
    it('should add item to cart', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
      });

      expect(result.current.items.length).toBe(1);
      expect(result.current.items[0]).toEqual(mockCartItem);
    });

    it('should add multiple items', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
        result.current.addItem({ ...mockCartItem, id: 'item-2' });
      });

      expect(result.current.items.length).toBe(2);
    });
  });

  describe('removeItem', () => {
    it('should remove item from cart', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
        result.current.removeItem('item-1');
      });

      expect(result.current.items.length).toBe(0);
    });

    it('should not remove item with different id', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
        result.current.removeItem('item-2');
      });

      expect(result.current.items.length).toBe(1);
    });
  });

  describe('updateItem', () => {
    it('should update item quantity', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
        result.current.updateItem('item-1', { quantity: 5 });
      });

      expect(result.current.items[0].quantity).toBe(5);
    });

    it('should update item properties', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
        result.current.updateItem('item-1', { quantity: 3 });
      });

      const updatedItem = result.current.items[0];
      expect(updatedItem.quantity).toBe(3);
      expect(updatedItem.id).toBe('item-1');
    });
  });

  describe('clearCart', () => {
    it('should clear all items', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
        result.current.addItem({ ...mockCartItem, id: 'item-2' });
        result.current.clearCart();
      });

      expect(result.current.items.length).toBe(0);
    });

    it('should reset cartId', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.setCartId('cart-123');
        result.current.clearCart();
      });

      expect(result.current.cartId).toBe('');
    });
  });

  describe('getTotalPrice', () => {
    it('should calculate total for single item', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
      });

      const total = result.current.getTotalPrice();
      expect(total).toBe(100);
    });

    it('should calculate total for multiple items', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
        result.current.addItem({
          ...mockCartItem,
          id: 'item-2',
          pricing: {
            ...mockCartItem.pricing,
            breakdown: { ...mockCartItem.pricing.breakdown, total: 150 },
          },
        });
      });

      const total = result.current.getTotalPrice();
      expect(total).toBe(250);
    });

    it('should account for quantity', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem({ ...mockCartItem, quantity: 3 });
      });

      const total = result.current.getTotalPrice();
      expect(total).toBe(300);
    });

    it('should return 0 for empty cart', () => {
      const { result } = renderHook(() => useCartStore());

      const total = result.current.getTotalPrice();
      expect(total).toBe(0);
    });
  });

  describe('getItemCount', () => {
    it('should count items in cart', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
        result.current.addItem({ ...mockCartItem, id: 'item-2' });
      });

      const count = result.current.getItemCount();
      expect(count).toBe(2);
    });

    it('should sum quantities', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem({ ...mockCartItem, quantity: 2 });
        result.current.addItem({ ...mockCartItem, id: 'item-2', quantity: 3 });
      });

      const count = result.current.getItemCount();
      expect(count).toBe(5);
    });

    it('should return 0 for empty cart', () => {
      const { result } = renderHook(() => useCartStore());

      const count = result.current.getItemCount();
      expect(count).toBe(0);
    });
  });

  describe('persistence', () => {
    it('should persist items to localStorage', () => {
      const { result } = renderHook(() => useCartStore());

      act(() => {
        result.current.addItem(mockCartItem);
      });

      const stored = localStorage.getItem('tent-cart-storage');
      expect(stored).toBeTruthy();
    });
  });
});
