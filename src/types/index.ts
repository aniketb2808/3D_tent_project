/**
 * Core types for the tent configurator
 * This is the data model foundation for the entire application
 */

// ===== Product & Base Configuration =====

export interface TentSize {
  width: number;
  height: number;
  depth: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  basePrice: number;
  size: TentSize;
  material: string;
  description?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  variants: ProductVariant[];
  defaultVariantId: string;
}

// ===== Customization Elements =====

export interface TextElement {
  id: string;
  type: 'text';
  content: string;
  position: {
    x: number;
    y: number;
  };
  style: {
    fontSize: number;
    fontFamily: string;
    fontWeight: 'normal' | 'bold';
    color: string;
    rotation: number;
  };
  dimensions: {
    width: number;
    height: number;
  };
}

export interface ImageElement {
  id: string;
  type: 'image';
  src: string; // Data URL or image path
  position: {
    x: number;
    y: number;
  };
  dimensions: {
    width: number;
    height: number;
  };
  rotation: number;
  opacity: number;
}

export type CustomizationElement = TextElement | ImageElement;

export interface ColorCustomization {
  innerFabric: string;
  outerFabric: string;
  legs: string;
  mechanism: string;
}

// ===== Complete Configuration =====

export interface TentConfiguration {
  id: string;
  productId: string;
  variantId: string;
  
  // Customizations
  colors: ColorCustomization;
  elements: CustomizationElement[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  name?: string;
}

// ===== Pricing Information =====

export interface PricingBreakdown {
  basePrice: number;
  customizationCosts: {
    text?: number;
    images?: number;
    colorChanges?: number;
    other?: number;
  };
  subtotal: number;
  tax?: number;
  total: number;
}

export interface PricingData {
  configuration: TentConfiguration;
  breakdown: PricingBreakdown;
}

// ===== Shopify Integration =====

export interface ShopifyVariant {
  id: string;
  title: string;
  price: number;
  sku?: string;
  image?: {
    src: string;
  };
}

export interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  variants: ShopifyVariant[];
}

export interface CartItem {
  id?: string;
  productId: string;
  variantId: string;
  quantity: number;
  customization: TentConfiguration;
  pricing: PricingData;
  metadata?: Record<string, any>;
  addedAt?: Date;
}

export interface CartState {
  items: CartItem[];
  cartId: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface ShopifyCartData {
  items: CartItem[];
  totalPrice: number;
}

// ===== PDF & Export =====

export interface PDFExportData {
  configuration: TentConfiguration;
  pricing: PricingData;
  images: {
    canvas2D: string; // Data URL
    preview3D: string; // Data URL
  };
  timestamp: Date;
}

// ===== UI State =====

export interface EditorState {
  selectedElementId: string | null;
  mode: '2d' | '3d' | 'split';
  showGrid: boolean;
  zoomLevel: number;
}

export interface UIState {
  editor: EditorState;
  sidebarOpen: boolean;
  activeTab: 'customization' | 'pricing' | 'preview';
}

// ===== Store State =====

export interface ConfiguratorState {
  // Data
  product: Product | null;
  configuration: TentConfiguration | null;
  pricing: PricingData | null;
  
  // UI
  ui: UIState;
  
  // Loading states
  isLoading: boolean;
  error: string | null;
}

// ===== API Responses =====

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PricingRequest {
  variantId: string;
  customizations: {
    textCount: number;
    imageCount: number;
    colorChangesCount: number;
  };
}

export interface PricingResponse extends ApiResponse<PricingBreakdown> {
  data: PricingBreakdown;
}
