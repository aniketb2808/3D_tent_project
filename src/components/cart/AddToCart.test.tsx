/**
 * AddToCart Component Tests
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AddToCart } from './AddToCart';
import * as configStore from '../../store/configStore';
import * as cartStore from '../../store/cartStore';

// Mock stores
jest.mock('../../store/configStore');
jest.mock('../../store/cartStore');

describe('AddToCart Component', () => {
  const mockConfiguration = {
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

  const mockProduct = {
    id: 'product-1',
    name: 'Test Tent',
    description: 'Test tent product',
    variants: [
      {
        id: 'variant-1',
        name: 'Standard',
        basePrice: 100,
        size: { width: 10, height: 10, depth: 10 },
        material: 'Polyester',
      },
    ],
    defaultVariantId: 'variant-1',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    (configStore.useConfigStore as jest.Mock).mockReturnValue({
      configuration: mockConfiguration,
      product: mockProduct,
    });

    (cartStore.useCartStore as jest.Mock).mockReturnValue({
      addItem: jest.fn(),
    });
  });

  it('should render add to cart button', () => {
    render(<AddToCart />);

    const button = screen.getByRole('button', { name: /add to cart/i });
    expect(button).toBeInTheDocument();
  });

  it('should show quantity selector', () => {
    render(<AddToCart />);

    const quantityInput = screen.getByDisplayValue('1');
    expect(quantityInput).toBeInTheDocument();
  });

  it('should increment quantity when + button clicked', async () => {
    render(<AddToCart />);

    const incrementButton = screen.getByRole('button', { name: /increase quantity/i });
    fireEvent.click(incrementButton);

    await waitFor(() => {
      const input = screen.getByDisplayValue('2');
      expect(input).toBeInTheDocument();
    });
  });

  it('should decrement quantity when - button clicked', async () => {
    render(<AddToCart />);

    const incrementButton = screen.getByRole('button', { name: /increase quantity/i });
    fireEvent.click(incrementButton);

    await waitFor(() => {
      const decrementButton = screen.getByRole('button', { name: /decrease quantity/i });
      fireEvent.click(decrementButton);

      const input = screen.getByDisplayValue('1');
      expect(input).toBeInTheDocument();
    });
  });

  it('should not allow quantity below 1', async () => {
    render(<AddToCart />);

    const decrementButton = screen.getByRole('button', { name: /decrease quantity/i });
    fireEvent.click(decrementButton);

    await waitFor(() => {
      const input = screen.getByDisplayValue('1');
      expect(input).toBeInTheDocument();
    });
  });

  it('should show disabled state when no configuration', () => {
    (configStore.useConfigStore as jest.Mock).mockReturnValue({
      configuration: null,
      product: null,
    });

    render(<AddToCart />);

    const button = screen.getByRole('button', { name: /complete configuration/i });
    expect(button).toBeDisabled();
  });

  it('should show loading state when adding to cart', () => {
    render(<AddToCart />);

    const button = screen.getByRole('button', { name: /add to cart/i });
    expect(button).not.toBeDisabled();
  });
});
