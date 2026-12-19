/**
 * Pricing Panel Component
 * Displays price breakdown and real-time updates
 */

import { useEffect, useState } from 'react';
import { useConfigStore } from '../../store/configStore';
import { pricingService } from '../../services/pricingService';
import type { PricingBreakdown } from '../../types';
import './PricingPanel.css';

export function PricingPanel() {
  const { configuration, product } = useConfigStore();
  const [pricing, setPricing] = useState<PricingBreakdown | null>(null);
  const [loading, setLoading] = useState(false);

  // Calculate price whenever configuration changes
  useEffect(() => {
    if (!configuration || !product) return;

    const calculatePrice = async () => {
      setLoading(true);
      try {
        // Find the variant
        const variant = product.variants.find((v) => v.id === configuration.variantId);
        if (!variant) return;

        // Calculate price using service
        const breakdown = await pricingService.calculatePrice(variant, configuration);
        setPricing(breakdown);
      } catch (error) {
        console.error('Error calculating price:', error);
      } finally {
        setLoading(false);
      }
    };

    calculatePrice();
  }, [configuration, product]);

  if (!pricing) {
    return (
      <div className="pricing-panel">
        <div className="pricing-loading">
          {loading ? 'Calculating price...' : 'No pricing available'}
        </div>
      </div>
    );
  }

  return (
    <div className="pricing-panel">
      {/* Base Price */}
      <div className="pricing-section">
        <h3>Price Breakdown</h3>
        
        <div className="pricing-item">
          <span className="pricing-label">Base Price</span>
          <span className="pricing-value">${pricing.basePrice.toFixed(2)}</span>
        </div>

        {/* Customization Costs */}
        {(pricing.customizationCosts.text !== 0 ||
          pricing.customizationCosts.images !== 0 ||
          pricing.customizationCosts.colorChanges !== 0) && (
          <div className="pricing-customizations">
            <h4>Customizations</h4>

            {pricing.customizationCosts.text && pricing.customizationCosts.text > 0 && (
              <div className="pricing-item">
                <span className="pricing-label">
                  Text Elements ({configuration?.elements.filter((el) => el.type === 'text').length})
                </span>
                <span className="pricing-value">${pricing.customizationCosts.text.toFixed(2)}</span>
              </div>
            )}

            {pricing.customizationCosts.images && pricing.customizationCosts.images > 0 && (
              <div className="pricing-item">
                <span className="pricing-label">
                  Images ({configuration?.elements.filter((el) => el.type === 'image').length})
                </span>
                <span className="pricing-value">${pricing.customizationCosts.images.toFixed(2)}</span>
              </div>
            )}

            {pricing.customizationCosts.colorChanges && pricing.customizationCosts.colorChanges > 0 && (
              <div className="pricing-item">
                <span className="pricing-label">Color Customization</span>
                <span className="pricing-value">${pricing.customizationCosts.colorChanges.toFixed(2)}</span>
              </div>
            )}

            {pricing.customizationCosts.other && pricing.customizationCosts.other > 0 && (
              <div className="pricing-item">
                <span className="pricing-label">Other</span>
                <span className="pricing-value">${pricing.customizationCosts.other.toFixed(2)}</span>
              </div>
            )}
          </div>
        )}

        {/* Subtotal */}
        <div className="pricing-divider"></div>
        <div className="pricing-item pricing-subtotal">
          <span className="pricing-label">Subtotal</span>
          <span className="pricing-value">${pricing.subtotal.toFixed(2)}</span>
        </div>

        {/* Tax */}
        {pricing.tax && pricing.tax > 0 && (
          <div className="pricing-item">
            <span className="pricing-label">Tax (10%)</span>
            <span className="pricing-value">${pricing.tax.toFixed(2)}</span>
          </div>
        )}

        {/* Total */}
        <div className="pricing-divider"></div>
        <div className="pricing-item pricing-total">
          <span className="pricing-label">Total</span>
          <span className="pricing-value pricing-total-amount">${pricing.total.toFixed(2)}</span>
        </div>
      </div>

      {/* Price Info */}
      <div className="pricing-info">
        <small>
          Prices update automatically as you customize. All prices in USD.
        </small>
      </div>

      {/* Quick Stats */}
      {configuration && (
        <div className="pricing-stats">
          <div className="stat">
            <span className="stat-value">{configuration.elements.length}</span>
            <span className="stat-label">Elements</span>
          </div>
          <div className="stat">
            <span className="stat-value">{configuration.elements.filter((el) => el.type === 'text').length}</span>
            <span className="stat-label">Texts</span>
          </div>
          <div className="stat">
            <span className="stat-value">{configuration.elements.filter((el) => el.type === 'image').length}</span>
            <span className="stat-label">Images</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default PricingPanel;
