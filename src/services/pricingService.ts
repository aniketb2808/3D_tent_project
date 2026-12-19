/**
 * Pricing Service
 * Handles price calculations and pricing logic
 * This service is API-first and can be connected to a real pricing API
 */

import type { PricingBreakdown, TentConfiguration, ProductVariant } from '../types';

export interface IPricingService {
  calculatePrice(variant: ProductVariant, config: TentConfiguration): Promise<PricingBreakdown>;
  getCustomizationCost(config: TentConfiguration): Promise<number>;
}

class PricingService implements IPricingService {
  /**
   * Calculate the total price for a configuration
   * This is where pricing logic is centralized
   */
  async calculatePrice(
    variant: ProductVariant,
    config: TentConfiguration
  ): Promise<PricingBreakdown> {
    try {
      // Get base price from variant
      const basePrice = variant.basePrice;

      // Calculate customization costs
      const customizationCosts = this.calculateCustomizationCosts(config);

      // Calculate subtotal
      const subtotal = basePrice + this.sumCosts(customizationCosts);

      // Calculate tax (assumed 10% for mock)
      const tax = Math.round(subtotal * 0.1 * 100) / 100;

      // Calculate total
      const total = subtotal + tax;

      return {
        basePrice,
        customizationCosts,
        subtotal,
        tax,
        total,
      };
    } catch (error) {
      console.error('Error calculating price:', error);
      throw new Error('Failed to calculate price');
    }
  }

  /**
   * Calculate costs for customizations
   * Breakdown by customization type
   */
  private calculateCustomizationCosts(config: TentConfiguration) {
    const costs = {
      text: 0,
      images: 0,
      colorChanges: 0,
      other: 0,
    };

    // Cost per text element: $5 each
    const textElements = config.elements.filter((el) => el.type === 'text');
    costs.text = textElements.length * 5;

    // Cost per image element: $15 each
    const imageElements = config.elements.filter((el) => el.type === 'image');
    costs.images = imageElements.length * 15;

    // Cost for custom colors: $20 if any color is different from default
    const defaultColors = {
      innerFabric: '#ffffff',
      outerFabric: '#2563eb',
      legs: '#222222',
      mechanism: '#888888',
    };

    const colorsChanged = Object.entries(config.colors).some(
      ([key, value]) => value !== defaultColors[key as keyof typeof defaultColors]
    );

    if (colorsChanged) {
      costs.colorChanges = 20;
    }

    return costs;
  }

  /**
   * Get customization cost from configuration
   */
  async getCustomizationCost(config: TentConfiguration): Promise<number> {
    const costs = this.calculateCustomizationCosts(config);
    return this.sumCosts(costs);
  }

  /**
   * Helper to sum all costs
   */
  private sumCosts(costs: Record<string, number>): number {
    return Object.values(costs).reduce((sum, cost) => sum + cost, 0);
  }
}

// Export singleton instance
export const pricingService = new PricingService();
