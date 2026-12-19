/**
 * Embed Utilities
 * Helper functions for embedding configurator in external sites
 */

import type { EmbedConfig } from '../components/embed/EmbedWrapper';

export interface EmbedOptions extends EmbedConfig {
  containerId?: string;
  width?: string;
  height?: string;
  origin?: string;
}

/**
 * Create and configure an iframe for the configurator
 * @param options - Configuration options for the embed
 * @returns HTMLIFrameElement
 */
export function createConfiguratorIframe(options: EmbedOptions = {}): HTMLIFrameElement {
  const {
    containerId = 'tent-configurator',
    width = '100%',
    height = '100%',
    origin = window.location.origin,
    ...config
  } = options;

  // Create container if needed
  let container = document.getElementById(containerId);
  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    container.style.width = width;
    container.style.height = height;
    document.body.appendChild(container);
  }

  // Create iframe
  const iframe = document.createElement('iframe');
  iframe.src = `${origin}/embed.html`;
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = 'none';
  iframe.style.borderRadius = '8px';
  iframe.setAttribute('title', 'Tent Configurator');
  iframe.setAttribute('allow', 'camera; microphone');

  container.appendChild(iframe);

  // Send configuration after iframe loads
  iframe.onload = () => {
    setTimeout(() => {
      iframe.contentWindow?.postMessage(
        { type: 'config', payload: config },
        origin
      );
    }, 500);
  };

  return iframe;
}

/**
 * Initialize embed with event listeners
 * @param iframe - The iframe element
 * @param options - Event callback options
 */
export interface EmbedEventHandlers {
  onReady?: () => void;
  onExport?: (data: any) => void;
  onCartUpdate?: (data: any) => void;
  onError?: (error: Error) => void;
}

export interface EmbedOptionsWithHandlers extends EmbedOptions {
  onReady?: () => void;
  onExport?: (data: any) => void;
  onCartUpdate?: (data: any) => void;
  onError?: (error: Error) => void;
}

export function initializeEmbedListeners(
  iframe: HTMLIFrameElement,
  handlers: EmbedEventHandlers = {}
): () => void {
  const handleMessage = (event: MessageEvent) => {
    // Verify origin
    if (iframe.src && !event.origin.includes(new URL(iframe.src).origin)) {
      console.warn('Message from unauthorized origin:', event.origin);
      return;
    }

    const { type, payload } = event.data;

    switch (type) {
      case 'ready':
        handlers.onReady?.();
        break;
      case 'export':
        handlers.onExport?.(payload);
        break;
      case 'cartUpdated':
        handlers.onCartUpdate?.(payload);
        break;
      case 'error':
        handlers.onError?.(new Error(payload?.message || 'Unknown error'));
        break;
      default:
        console.warn('Unknown message type:', type);
    }
  };

  window.addEventListener('message', handleMessage);

  // Return cleanup function
  return () => window.removeEventListener('message', handleMessage);
}

/**
 * Send message to embedded configurator
 * @param iframe - The iframe element
 * @param type - Message type
 * @param payload - Message payload
 */
export function sendMessageToEmbed(
  iframe: HTMLIFrameElement,
  type: string,
  payload?: any
): void {
  const origin = new URL(iframe.src).origin;
  iframe.contentWindow?.postMessage({ type, payload }, origin);
}

/**
 * Generate embed HTML snippet for documentation
 */
export function generateEmbedHTML(options: EmbedOptionsWithHandlers = {}): string {
  const configObj = {
    ...(options.theme && { theme: options.theme }),
    ...(options.compact && { compact: options.compact }),
    ...(options.hideHeader && { hideHeader: options.hideHeader }),
    ...(options.hidePricing && { hidePricing: options.hidePricing }),
  };

  return `<!-- Tent Configurator Embed -->
<div id="tent-configurator" style="width: 100%; height: 600px;">
  <!-- Configurator will load here -->
</div>

<script src="https://your-domain.com/embed-loader.js"></script>
<script>
  TentConfigurator.create({
    containerId: 'tent-configurator',
    ${Object.entries(configObj).map(([key, value]) => `${key}: ${JSON.stringify(value)},`).join('\n    ')}
    onReady: function() {
      console.log('Configurator is ready!');
    },
    onCartUpdate: function(data) {
      console.log('Cart updated:', data);
    }
  });
</script>`;
}

/**
 * Global configurator object for external embed scripts
 */
export const TentConfigurator = {
  create(options: EmbedOptionsWithHandlers = {}) {
    const iframe = createConfiguratorIframe(options);
    initializeEmbedListeners(iframe, {
      onReady: options.onReady,
      onCartUpdate: options.onCartUpdate,
      onExport: options.onExport,
      onError: options.onError,
    });
    return iframe;
  },

  sendMessage(iframe: HTMLIFrameElement, type: string, payload?: any) {
    sendMessageToEmbed(iframe, type, payload);
  },

  generateHTML(options: EmbedOptionsWithHandlers = {}) {
    return generateEmbedHTML(options);
  },
};

// Expose to window for external use
declare global {
  interface Window {
    TentConfigurator: typeof TentConfigurator;
  }
}

if (typeof window !== 'undefined') {
  window.TentConfigurator = TentConfigurator;
}

export default TentConfigurator;
