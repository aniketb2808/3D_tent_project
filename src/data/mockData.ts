/**
 * Mock Data
 * Sample data for development and testing
 */

import type { Product, ProductVariant } from '../types';

export const mockCanopyProduct: Product = {
  id: 'product-canopy-10x10',
  name: '10x10 Custom Canopy Tent',
  description:
    'Custom 10x10 canopy tent with company logo, dye sublimation printing, and a lifetime frame warranty. 2-day production. No minimums, no setup fees.',
  variants: [
    {
      id: 'variant-standard',
      name: 'Standard (Basic Colors)',
      basePrice: 199.99,
      size: {
        width: 10,
        height: 8,
        depth: 10,
      },
      material: 'Polyester Blend',
      description: 'Standard canopy with basic color options',
    },
    {
      id: 'variant-premium',
      name: 'Premium (Custom Colors)',
      basePrice: 299.99,
      size: {
        width: 10,
        height: 8.5,
        depth: 10,
      },
      material: 'Premium Polyester',
      description: 'Premium canopy with extended color palette',
    },
    {
      id: 'variant-deluxe',
      name: 'Deluxe (Full Customization)',
      basePrice: 399.99,
      size: {
        width: 10,
        height: 9,
        depth: 10,
      },
      material: 'Professional Grade Polyester',
      description: 'Full customization options with premium materials',
    },
  ],
  defaultVariantId: 'variant-standard',
};

export const mockProducts: Product[] = [mockCanopyProduct];

/**
 * Get mock product by ID
 */
export function getMockProduct(productId: string): Product | undefined {
  return mockProducts.find((p) => p.id === productId);
}

/**
 * Get all mock variants for a product
 */
export function getMockVariants(productId: string): ProductVariant[] {
  const product = getMockProduct(productId);
  return product?.variants || [];
}

/**
 * Get mock variant by ID
 */
export function getMockVariant(productId: string, variantId: string): ProductVariant | undefined {
  const variants = getMockVariants(productId);
  return variants.find((v) => v.id === variantId);
}
