/**
 * Configuration Utility Functions
 * Helper functions for working with configurations
 */

import type { TentConfiguration, Product, ProductVariant } from '../types';

/**
 * Create a new empty configuration
 */
export function createEmptyConfiguration(
  productId: string,
  variantId: string,
  name?: string
): TentConfiguration {
  return {
    id: generateId(),
    productId,
    variantId,
    colors: {
      innerFabric: '#ffffff',
      outerFabric: '#2563eb',
      legs: '#222222',
      mechanism: '#888888',
    },
    elements: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    name,
  };
}

/**
 * Clone a configuration
 */
export function cloneConfiguration(config: TentConfiguration): TentConfiguration {
  return {
    ...config,
    id: generateId(),
    elements: config.elements.map((el) => ({ ...el, id: generateId() })),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Serialize configuration to JSON (safe for storage/transmission)
 */
export function serializeConfiguration(config: TentConfiguration): string {
  return JSON.stringify({
    ...config,
    createdAt: config.createdAt.toISOString(),
    updatedAt: config.updatedAt.toISOString(),
  });
}

/**
 * Deserialize configuration from JSON
 */
export function deserializeConfiguration(json: string): TentConfiguration {
  const data = JSON.parse(json);
  return {
    ...data,
    createdAt: new Date(data.createdAt),
    updatedAt: new Date(data.updatedAt),
  };
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate a unique element ID
 */
export function generateElementId(type: string): string {
  return `${type}-${generateId()}`;
}

/**
 * Validate configuration has all required fields
 */
export function isValidConfiguration(config: TentConfiguration): boolean {
  return !!(
    config.id &&
    config.productId &&
    config.variantId &&
    config.colors &&
    Array.isArray(config.elements)
  );
}

/**
 * Get configuration summary for display
 */
export function getConfigurationSummary(config: TentConfiguration): {
  textElements: number;
  imageElements: number;
  customColors: boolean;
} {
  const textElements = config.elements.filter((el) => el.type === 'text').length;
  const imageElements = config.elements.filter((el) => el.type === 'image').length;

  const defaultColors = {
    innerFabric: '#ffffff',
    outerFabric: '#2563eb',
    legs: '#222222',
    mechanism: '#888888',
  };

  const customColors = Object.entries(config.colors).some(
    ([key, value]) => value !== defaultColors[key as keyof typeof defaultColors]
  );

  return {
    textElements,
    imageElements,
    customColors,
  };
}

/**
 * Find variant by ID in product
 */
export function findVariant(product: Product, variantId: string): ProductVariant | undefined {
  return product.variants.find((v) => v.id === variantId);
}

/**
 * Get default variant from product
 */
export function getDefaultVariant(product: Product): ProductVariant {
  const defaultVariant = product.variants.find((v) => v.id === product.defaultVariantId);
  return defaultVariant || product.variants[0];
}

/**
 * Calculate configuration data size (in KB)
 * Useful for checking if config is too large for transmission
 */
export function calculateConfigSize(config: TentConfiguration): number {
  const json = serializeConfiguration(config);
  return new Blob([json]).size / 1024; // in KB
}

/**
 * Check if configuration has unsaved changes
 */
export function hasUnsavedChanges(config1: TentConfiguration, config2: TentConfiguration): boolean {
  // Compare all properties except createdAt
  return JSON.stringify({ ...config1, createdAt: null, updatedAt: null }) !==
         JSON.stringify({ ...config2, createdAt: null, updatedAt: null });
}

/**
 * Export configuration as JSON file
 */
export function exportConfigurationAsJSON(config: TentConfiguration, filename?: string): void {
  const json = serializeConfiguration(config);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `configuration-${config.id}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Import configuration from JSON file
 */
export function importConfigurationFromJSON(file: File): Promise<TentConfiguration> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        const config = deserializeConfiguration(json);
        resolve(config);
      } catch (error) {
        reject(new Error('Failed to import configuration'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
