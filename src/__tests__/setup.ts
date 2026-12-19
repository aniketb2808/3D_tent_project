/**
 * Test Utilities and Setup
 * Shared utilities for tests
 */

import type { Product, TentConfiguration, ProductVariant } from '../types';

export const createMockVariant = (overrides?: Partial<ProductVariant>): ProductVariant => ({
  id: 'variant-1',
  name: 'Standard',
  basePrice: 100,
  size: { width: 10, height: 10, depth: 10 },
  material: 'Polyester',
  ...overrides,
});

export const createMockProduct = (overrides?: Partial<Product>): Product => ({
  id: 'product-1',
  name: 'Test Tent',
  description: 'Test tent product',
  variants: [createMockVariant()],
  defaultVariantId: 'variant-1',
  ...overrides,
});

export const createMockConfiguration = (
  overrides?: Partial<TentConfiguration>
): TentConfiguration => ({
  id: 'config-1',
  productId: 'product-1',
  variantId: 'variant-1',
  colors: {
    innerFabric: '#ffffff',
    outerFabric: '#2563eb',
    legs: '#000000',
    mechanism: '#666666',
  },
  elements: [],
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const waitFor = (callback: () => void, options = { timeout: 1000 }) => {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const interval = setInterval(() => {
      try {
        callback();
        clearInterval(interval);
        resolve(true);
      } catch (error) {
        if (Date.now() - start > options.timeout) {
          clearInterval(interval);
          reject(error);
        }
      }
    }, 50);
  });
};
