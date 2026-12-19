/**
 * Configuration Utils Tests
 */

import { createEmptyConfiguration, generateElementId } from './configurationUtils';

describe('configurationUtils', () => {
  describe('createEmptyConfiguration', () => {
    it('should create a valid empty configuration', () => {
      const config = createEmptyConfiguration('product-1', 'variant-1');

      expect(config.id).toBeDefined();
      expect(config.productId).toBe('product-1');
      expect(config.variantId).toBe('variant-1');
      expect(config.colors).toBeDefined();
      expect(config.elements).toEqual([]);
      expect(config.createdAt).toBeInstanceOf(Date);
      expect(config.updatedAt).toBeInstanceOf(Date);
    });

    it('should have default colors', () => {
      const config = createEmptyConfiguration('product-1', 'variant-1');

      expect(config.colors.innerFabric).toBeTruthy();
      expect(config.colors.outerFabric).toBeTruthy();
      expect(config.colors.legs).toBeTruthy();
      expect(config.colors.mechanism).toBeTruthy();
    });

    it('should start with empty elements array', () => {
      const config = createEmptyConfiguration('product-1', 'variant-1');

      expect(Array.isArray(config.elements)).toBe(true);
      expect(config.elements.length).toBe(0);
    });
  });

  describe('generateElementId', () => {
    it('should generate a unique id', () => {
      const id1 = generateElementId();
      const id2 = generateElementId();

      expect(id1).toBeTruthy();
      expect(id2).toBeTruthy();
      expect(id1).not.toBe(id2);
    });

    it('should generate id with correct prefix', () => {
      const id = generateElementId();

      expect(id).toMatch(/^elem-/);
    });

    it('should generate predictable id format', () => {
      const id = generateElementId();

      expect(id).toMatch(/^elem-\w+$/);
    });
  });
});
