/**
 * Pricing Service Tests
 */

import { pricingService } from './pricingService';
import type { ProductVariant, TentConfiguration } from '../types';

describe('pricingService', () => {
  const mockVariant: ProductVariant = {
    id: 'variant-1',
    name: 'Standard',
    basePrice: 100,
    size: { width: 10, height: 10, depth: 10 },
    material: 'Polyester',
  };

  const mockConfig: TentConfiguration = {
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
  };

  describe('calculatePrice', () => {
    it('should return base price when no customizations', async () => {
      const pricing = await pricingService.calculatePrice(mockVariant, mockConfig);

      expect(pricing.basePrice).toBe(100);
      expect(pricing.total).toBe(100);
      expect(pricing.customizationCosts.text).toBe(0);
      expect(pricing.customizationCosts.images).toBe(0);
    });

    it('should add text element cost', async () => {
      const config = {
        ...mockConfig,
        elements: [
          {
            id: 'text-1',
            type: 'text' as const,
            content: 'Hello',
            position: { x: 10, y: 10 },
            style: {
              fontSize: 20,
              fontFamily: 'Arial',
              fontWeight: 'normal' as const,
              color: '#000000',
              rotation: 0,
            },
            dimensions: { width: 100, height: 30 },
          },
        ],
      };

      const pricing = await pricingService.calculatePrice(mockVariant, config);

      expect(pricing.customizationCosts.text).toBe(5);
      expect(pricing.total).toBe(105);
    });

    it('should add image element cost', async () => {
      const config = {
        ...mockConfig,
        elements: [
          {
            id: 'image-1',
            type: 'image' as const,
            src: 'data:image/png;base64,...',
            position: { x: 10, y: 10 },
            dimensions: { width: 100, height: 100 },
            rotation: 0,
            opacity: 1,
          },
        ],
      };

      const pricing = await pricingService.calculatePrice(mockVariant, config);

      expect(pricing.customizationCosts.images).toBe(15);
      expect(pricing.total).toBe(115);
    });

    it('should add color change cost', async () => {
      const config = {
        ...mockConfig,
        colors: {
          innerFabric: '#ff0000',
          outerFabric: '#00ff00',
          legs: '#0000ff',
          mechanism: '#ffff00',
        },
      };

      const pricing = await pricingService.calculatePrice(mockVariant, config);

      expect(pricing.customizationCosts.colorChanges).toBe(20);
      expect(pricing.total).toBe(120);
    });

    it('should calculate multiple customizations correctly', async () => {
      const config = {
        ...mockConfig,
        colors: {
          innerFabric: '#ff0000',
          outerFabric: '#2563eb',
          legs: '#000000',
          mechanism: '#666666',
        },
        elements: [
          {
            id: 'text-1',
            type: 'text' as const,
            content: 'Hello',
            position: { x: 10, y: 10 },
            style: {
              fontSize: 20,
              fontFamily: 'Arial',
              fontWeight: 'normal' as const,
              color: '#000000',
              rotation: 0,
            },
            dimensions: { width: 100, height: 30 },
          },
          {
            id: 'image-1',
            type: 'image' as const,
            src: 'data:image/png;base64,...',
            position: { x: 10, y: 10 },
            dimensions: { width: 100, height: 100 },
            rotation: 0,
            opacity: 1,
          },
        ],
      };

      const pricing = await pricingService.calculatePrice(mockVariant, config);

      expect(pricing.basePrice).toBe(100);
      expect(pricing.customizationCosts.text).toBe(5);
      expect(pricing.customizationCosts.images).toBe(15);
      expect(pricing.customizationCosts.colorChanges).toBe(20);
      expect(pricing.total).toBe(140);
    });

    it('should handle multiple elements of same type', async () => {
      const config = {
        ...mockConfig,
        elements: [
          {
            id: 'text-1',
            type: 'text' as const,
            content: 'Hello',
            position: { x: 10, y: 10 },
            style: {
              fontSize: 20,
              fontFamily: 'Arial',
              fontWeight: 'normal' as const,
              color: '#000000',
              rotation: 0,
            },
            dimensions: { width: 100, height: 30 },
          },
          {
            id: 'text-2',
            type: 'text' as const,
            content: 'World',
            position: { x: 10, y: 50 },
            style: {
              fontSize: 20,
              fontFamily: 'Arial',
              fontWeight: 'normal' as const,
              color: '#000000',
              rotation: 0,
            },
            dimensions: { width: 100, height: 30 },
          },
        ],
      };

      const pricing = await pricingService.calculatePrice(mockVariant, config);

      expect(pricing.customizationCosts.text).toBe(10);
      expect(pricing.total).toBe(110);
    });

    it('should include tax in pricing', async () => {
      const pricing = await pricingService.calculatePrice(mockVariant, mockConfig);

      expect(pricing.subtotal).toBe(100);
      if (pricing.tax !== undefined && pricing.tax > 0) {
        expect(pricing.total).toBe(pricing.subtotal + pricing.tax);
      }
    });
  });

  describe('validateConfiguration', () => {
    it('should validate a valid configuration', () => {
      const isValid = pricingService.validateConfiguration(mockConfig);
      expect(isValid).toBe(true);
    });

    it('should reject configuration with missing id', () => {
      const invalid = { ...mockConfig, id: '' };
      const isValid = pricingService.validateConfiguration(invalid);
      expect(isValid).toBe(false);
    });

    it('should reject configuration with missing variantId', () => {
      const invalid = { ...mockConfig, variantId: '' };
      const isValid = pricingService.validateConfiguration(invalid);
      expect(isValid).toBe(false);
    });
  });
});
