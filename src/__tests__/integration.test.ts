/**
 * Integration Tests
 * Tests for complete workflows and feature interactions
 */

import { pricingService } from '../services/pricingService';
import { createMockProduct, createMockConfiguration } from './setup';

describe('Integration: Add to Cart Workflow', () => {
  it('should calculate price for configured product', async () => {
    const product = createMockProduct();
    const variant = product.variants[0];
    const config = createMockConfiguration({
      variantId: variant.id,
      elements: [
        {
          id: 'text-1',
          type: 'text' as const,
          content: 'Custom Text',
          position: { x: 10, y: 10 },
          style: {
            fontSize: 24,
            fontFamily: 'Arial',
            fontWeight: 'normal' as const,
            color: '#000000',
            rotation: 0,
          },
          dimensions: { width: 150, height: 40 },
        },
      ],
    });

    const pricing = await pricingService.calculatePrice(variant, config);

    expect(pricing.basePrice).toBe(100);
    expect(pricing.customizationCosts.text).toBe(5);
    expect(pricing.total).toBe(105);
  });

  it('should handle complex customization', async () => {
    const product = createMockProduct();
    const variant = product.variants[0];
    
    const config = createMockConfiguration({
      variantId: variant.id,
      colors: {
        innerFabric: '#ff0000',
        outerFabric: '#00ff00',
        legs: '#0000ff',
        mechanism: '#ffff00',
      },
      elements: [
        {
          id: 'text-1',
          type: 'text' as const,
          content: 'Text 1',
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
          content: 'Text 2',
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
        {
          id: 'image-1',
          type: 'image' as const,
          src: 'data:image/png;base64,...',
          position: { x: 10, y: 100 },
          dimensions: { width: 100, height: 100 },
          rotation: 0,
          opacity: 1,
        },
      ],
    });

    const pricing = await pricingService.calculatePrice(variant, config);

    expect(pricing.basePrice).toBe(100);
    expect(pricing.customizationCosts.text).toBe(10); // 2 text elements
    expect(pricing.customizationCosts.images).toBe(15);
    expect(pricing.customizationCosts.colorChanges).toBe(20);
    expect(pricing.total).toBe(145);
  });
});

describe('Integration: Pricing Calculations', () => {
  it('should calculate different pricing for different variants', async () => {
    const product = createMockProduct({
      variants: [
        createMockVariant({ id: 'standard', name: 'Standard', basePrice: 100 }),
        createMockVariant({ id: 'premium', name: 'Premium', basePrice: 200 }),
      ],
    });

    const config = createMockConfiguration();
    
    const standardPricing = await pricingService.calculatePrice(product.variants[0], config);
    const premiumPricing = await pricingService.calculatePrice(product.variants[1], config);

    expect(standardPricing.basePrice).toBe(100);
    expect(premiumPricing.basePrice).toBe(200);
    expect(premiumPricing.total).toBe(premiumPricing.basePrice);
  });
});

describe('Integration: Configuration Validation', () => {
  it('should validate complete configuration', () => {
    const config = createMockConfiguration();
    const isValid = pricingService.validateConfiguration(config);
    expect(isValid).toBe(true);
  });

  it('should reject incomplete configuration', () => {
    const config = createMockConfiguration({ id: '' });
    const isValid = pricingService.validateConfiguration(config);
    expect(isValid).toBe(false);
  });
});
