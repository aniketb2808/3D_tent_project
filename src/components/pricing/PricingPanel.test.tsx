/**
 * PricingPanel Component Tests
 */

import { render, screen } from '@testing-library/react';
import { PricingPanel } from './PricingPanel';
import * as configStore from '../../store/configStore';

jest.mock('../../store/configStore');

describe('PricingPanel Component', () => {
  const mockPricing = {
    configuration: {
      id: 'config-1',
      productId: 'product-1',
      variantId: 'variant-1',
      colors: {},
      elements: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    breakdown: {
      basePrice: 100,
      customizationCosts: {
        text: 5,
        images: 15,
        colorChanges: 20,
      },
      subtotal: 140,
      total: 140,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    (configStore.useConfigStore as jest.Mock).mockReturnValue({
      configuration: mockPricing.configuration,
      pricing: mockPricing,
    });
  });

  it('should render pricing panel', () => {
    render(<PricingPanel />);

    const panel = screen.getByRole('heading', { level: 2, name: /pricing breakdown/i });
    expect(panel).toBeInTheDocument();
  });

  it('should display base price', () => {
    render(<PricingPanel />);

    expect(screen.getByText(/base price/i)).toBeInTheDocument();
    expect(screen.getByText(/\$100\.00/i)).toBeInTheDocument();
  });

  it('should display text element costs', () => {
    render(<PricingPanel />);

    expect(screen.getByText(/text elements/i)).toBeInTheDocument();
    expect(screen.getByText(/\$5\.00/i)).toBeInTheDocument();
  });

  it('should display image element costs', () => {
    render(<PricingPanel />);

    expect(screen.getByText(/images/i)).toBeInTheDocument();
    expect(screen.getByText(/\$15\.00/i)).toBeInTheDocument();
  });

  it('should display color change costs', () => {
    render(<PricingPanel />);

    expect(screen.getByText(/color.*change/i)).toBeInTheDocument();
    expect(screen.getByText(/\$20\.00/i)).toBeInTheDocument();
  });

  it('should display total price', () => {
    render(<PricingPanel />);

    expect(screen.getByText(/total/i)).toBeInTheDocument();
  });

  it('should handle empty customization costs', () => {
    const emptyPricing = {
      ...mockPricing,
      breakdown: {
        basePrice: 100,
        customizationCosts: {},
        subtotal: 100,
        total: 100,
      },
    };

    (configStore.useConfigStore as jest.Mock).mockReturnValue({
      configuration: mockPricing.configuration,
      pricing: emptyPricing,
    });

    render(<PricingPanel />);

    expect(screen.getByText(/total/i)).toBeInTheDocument();
  });
});
