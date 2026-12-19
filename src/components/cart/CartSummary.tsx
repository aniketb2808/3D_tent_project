/**
 * Cart Summary Component
 * Displays cart count and total price
 * Shows quick access to cart items
 */

import { useState } from 'react';
import { useCartStore } from '../../store/cartStore';
import './CartSummary.css';

export function CartSummary() {
  const { items, getTotalPrice, getItemCount, removeItem } = useCartStore();
  const [expanded, setExpanded] = useState(false);

  const itemCount = getItemCount();
  const totalPrice = getTotalPrice();

  return (
    <div className="cart-summary">
      <button
        className="cart-button"
        onClick={() => setExpanded(!expanded)}
        aria-label={`Cart: ${itemCount} items`}
      >
        <span className="cart-icon">🛒</span>
        <span className="cart-count">{itemCount}</span>
        <span className="cart-price">${totalPrice.toFixed(2)}</span>
      </button>

      {expanded && (
        <div className="cart-dropdown">
          <div className="cart-header">
            <h3>Shopping Cart</h3>
            <button
              className="close-btn"
              onClick={() => setExpanded(false)}
              aria-label="Close cart"
            >
              ✕
            </button>
          </div>

          {items.length === 0 ? (
            <div className="cart-empty">
              <p>Your cart is empty</p>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {items.map((item) => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-info">
                      <h4>{item.customization.name || 'Custom Tent'}</h4>
                      <p className="cart-item-sku">
                        Qty: {item.quantity} × ${item.pricing.breakdown.total.toFixed(2)}
                      </p>
                      <p className="cart-item-total">
                        ${(item.pricing.breakdown.total * item.quantity).toFixed(2)}
                      </p>
                    </div>
                    <button
                      className="remove-btn"
                      onClick={() => removeItem(item.id!)}
                      aria-label="Remove item from cart"
                      title="Remove from cart"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-footer">
                <div className="cart-totals">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="total-row">
                    <span>Shipping:</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>
                <button className="checkout-btn">Proceed to Checkout →</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default CartSummary;
