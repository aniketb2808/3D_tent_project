/**
 * Zustand store for managing configurator state
 * This is the single source of truth for the application
 */

import { create } from 'zustand';
import type {
  ConfiguratorState,
  TentConfiguration,
  Product,
  PricingData,
  CustomizationElement,
  ColorCustomization,
  UIState,
} from '../types';

interface ConfiguratorStore extends ConfiguratorState {
  // Configuration actions
  setProduct: (product: Product) => void;
  setConfiguration: (configuration: TentConfiguration) => void;
  updateConfiguration: (updates: Partial<TentConfiguration>) => void;
  
  // Customization actions
  addElement: (element: CustomizationElement) => void;
  updateElement: (id: string, updates: Partial<CustomizationElement>) => void;
  removeElement: (id: string) => void;
  
  // Color actions
  updateColors: (colors: Partial<ColorCustomization>) => void;
  
  // Pricing actions
  setPricing: (pricing: PricingData) => void;
  
  // UI actions
  setUIState: (ui: Partial<UIState>) => void;
  setSelectedElement: (id: string | null) => void;
  setEditorMode: (mode: '2d' | '3d' | 'split') => void;
  setActiveTab: (tab: 'customization' | 'pricing' | 'preview') => void;
  
  // Loading and error
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Reset
  reset: () => void;
}

const initialState: ConfiguratorState = {
  product: null,
  configuration: null,
  pricing: null,
  ui: {
    editor: {
      selectedElementId: null,
      mode: 'split',
      showGrid: true,
      zoomLevel: 1,
    },
    sidebarOpen: true,
    activeTab: 'customization',
  },
  isLoading: false,
  error: null,
};

export const useConfigStore = create<ConfiguratorStore>((set) => ({
  ...initialState,

  // Configuration actions
  setProduct: (product) =>
    set({ product }),

  setConfiguration: (configuration) =>
    set({ configuration }),

  updateConfiguration: (updates) =>
    set((state) => {
      if (!state.configuration) return {};
      return {
        configuration: {
          ...state.configuration,
          ...updates,
          updatedAt: new Date(),
        },
      };
    }),

  // Customization actions
  addElement: (element) =>
    set((state) => {
      if (!state.configuration) return {};
      return {
        configuration: {
          ...state.configuration,
          elements: [...state.configuration.elements, element],
          updatedAt: new Date(),
        },
      };
    }),

  updateElement: (id, updates) =>
    set((state) => {
      if (!state.configuration) return {};
      return {
        configuration: {
          ...state.configuration,
          elements: state.configuration.elements.map((el) =>
            el.id === id ? { ...el, ...updates } : el
          ) as CustomizationElement[],
          updatedAt: new Date(),
        },
      };
    }),

  removeElement: (id) =>
    set((state) => {
      if (!state.configuration) return {};
      return {
        configuration: {
          ...state.configuration,
          elements: state.configuration.elements.filter((el) => el.id !== id),
          updatedAt: new Date(),
        },
      };
    }),

  // Color actions
  updateColors: (colors) =>
    set((state) => {
      if (!state.configuration) return {};
      return {
        configuration: {
          ...state.configuration,
          colors: { ...state.configuration.colors, ...colors },
          updatedAt: new Date(),
        },
      };
    }),

  // Pricing actions
  setPricing: (pricing) =>
    set({ pricing }),

  // UI actions
  setUIState: (ui) =>
    set((state) => ({
      ui: { ...state.ui, ...ui },
    })),

  setSelectedElement: (id) =>
    set((state) => ({
      ui: {
        ...state.ui,
        editor: { ...state.ui.editor, selectedElementId: id },
      },
    })),

  setEditorMode: (mode) =>
    set((state) => ({
      ui: {
        ...state.ui,
        editor: { ...state.ui.editor, mode },
      },
    })),

  setActiveTab: (tab) =>
    set((state) => ({
      ui: { ...state.ui, activeTab: tab },
    })),

  // Loading and error
  setLoading: (isLoading) =>
    set({ isLoading }),

  setError: (error) =>
    set({ error }),

  // Reset to initial state
  reset: () =>
    set(initialState),
}));
