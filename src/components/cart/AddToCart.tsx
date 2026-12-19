/**
 * Add To Cart Component
 * Handles adding configured tent to shopping cart
 * Integrates with Shopify and cart persistence
 */

import { useState } from 'react';
import { useConfigStore } from '../../store/configStore';
import { useCartStore } from '../../store/cartStore';
import { shopifyService } from '../../services/shopifyService';
import { pricingService } from '../../services/pricingService';
import type { CartItem } from '../../types';
import './AddToCart.css';

export function AddToCart() {
  const { configuration, product } = useConfigStore();
  const { addItem } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = async () => {
    if (!configuration || !product) {
      setMessage({ type: 'error', text: 'Configuration incomplete' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      // Find variant
      const variant = product.variants.find((v) => v.id === configuration.variantId);
      if (!variant) {
        throw new Error('Variant not found');
      }

      // Validate configuration
      const validationResult = await shopifyService.validateConfiguration(configuration);
      if (!validationResult.success) {
        throw new Error(validationResult.error || 'Configuration validation failed');
      }

      // Calculate pricing
      const pricing = await pricingService.calculatePrice(variant, configuration);

      // Create cart item
      const cartItem: CartItem = {
        id: `item-${Date.now()}`,
        productId: product.id,
        variantId: configuration.variantId,
        quantity,
        customization: configuration,
        pricing: {
          configuration,
          breakdown: pricing,
        },
      };

      // Add to Shopify
      const shopifyResult = await shopifyService.addToCart(cartItem);
      if (!shopifyResult.success) {
        throw new Error(shopifyResult.error || 'Failed to add to cart');
      }

      // Add to local cart store
      addItem(cartItem);

      setMessage({
        type: 'success',
        text: `✓ Added ${quantity} tent(s) to cart!`,
      });

      // Reset quantity after success
      setQuantity(1);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to add to cart',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!configuration || !product) {
    return (
      <div className="add-to-cart">
        <button className="btn-add-to-cart" disabled>
          Complete configuration first
        </button>
      </div>
    );
  }

  return (
    <div className="add-to-cart">
      <div className="quantity-selector">
        <label htmlFor="quantity">Quantity:</label>
        <div className="quantity-input">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <input
            id="quantity"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            min="1"
            max="99"
          />
          <button
            onClick={() => setQuantity(Math.min(99, quantity + 1))}
            disabled={quantity >= 99}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>

      <button
        onClick={handleAddToCart}
        disabled={loading}
        className="btn-add-to-cart primary"
      >
        {loading ? '⏳ Adding to cart...' : '🛒 Add to Cart'}
      </button>

      {message && (
        <div className={`message message-${message.type}`}>
          {message.text}
        </div>
      )}
    </div>
  );
}

export default AddToCart;
