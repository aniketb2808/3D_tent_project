/**
 * Embed Wrapper Component
 * Wraps configurator for iframe embedding
 * Handles parent window communication via postMessage
 */

import { useEffect, useRef } from 'react';
import Configurator from '../../pages/Configurator';
import './EmbedWrapper.css';

export interface EmbedConfig {
  productId?: string;
  variantId?: string;
  theme?: 'light' | 'dark';
  hideHeader?: boolean;
  hidePricing?: boolean;
  compact?: boolean;
}

interface EmbedMessage {
  type: 'config' | 'export' | 'addToCart' | 'ready';
  payload?: any;
}

export function EmbedWrapper() {
  const containerRef = useRef<HTMLDivElement>(null);
  const configRef = useRef<EmbedConfig>({});

  useEffect(() => {
    // Listen for parent window messages
    const handleMessage = (event: MessageEvent<EmbedMessage>) => {
      // Verify origin in production
      if (typeof import.meta !== 'undefined' && import.meta.env.PROD &&
          event.origin !== window.location.origin) {
        console.warn('Unauthorized origin:', event.origin);
        return;
      }

      const { type, payload } = event.data;

      switch (type) {
        case 'config':
          configRef.current = { ...configRef.current, ...payload };
          applyConfig(payload);
          break;
        case 'export':
          handleExport();
          break;
        case 'addToCart':
          handleAddToCart(payload);
          break;
        default:
          console.warn('Unknown message type:', type);
      }
    };

    window.addEventListener('message', handleMessage);

    // Notify parent that iframe is ready
    window.parent.postMessage({ type: 'ready', payload: { version: '1.0' } }, '*');

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const applyConfig = (config: EmbedConfig) => {
    if (!containerRef.current) return;

    // Apply theme
    if (config.theme === 'dark') {
      containerRef.current.classList.add('embed-dark-theme');
    } else {
      containerRef.current.classList.remove('embed-dark-theme');
    }

    // Apply compact mode
    if (config.compact) {
      containerRef.current.classList.add('embed-compact');
    } else {
      containerRef.current.classList.remove('embed-compact');
    }

    // Apply visibility settings
    if (config.hideHeader) {
      containerRef.current.classList.add('embed-hide-header');
    }
    if (config.hidePricing) {
      containerRef.current.classList.add('embed-hide-pricing');
    }
  };

  const handleExport = () => {
    // Trigger PDF export and send data back to parent
    window.parent.postMessage(
      { type: 'export', payload: { status: 'initiated' } },
      '*'
    );
  };

  const handleAddToCart = (payload: any) => {
    // Handle add to cart and sync with parent
    window.parent.postMessage(
      { type: 'cartUpdated', payload },
      '*'
    );
  };

  return (
    <div ref={containerRef} className="embed-wrapper">
      <Configurator />
    </div>
  );
}

export default EmbedWrapper;
