/**
 * Tent Configurator Embed Loader
 * Drop-in script for external site embedding
 * Usage: <script src="https://your-domain.com/embed-loader.js"></script>
 */

(function (window) {
  'use strict';

  const EMBED_VERSION = '1.0.0';
  const DEFAULT_ORIGIN = window.location.origin;
  const EMBED_URL = `${DEFAULT_ORIGIN}/embed.html`;

  /**
   * Create and configure a configurator embed
   */
  function createConfigurator(options = {}) {
    const {
      containerId = 'tent-configurator',
      width = '100%',
      height = '600px',
      theme = 'light',
      compact = false,
      hideHeader = false,
      hidePricing = false,
      onReady = null,
      onExport = null,
      onCartUpdate = null,
      onError = null,
    } = options;

    // Get or create container
    let container = document.getElementById(containerId);
    if (!container) {
      container = document.createElement('div');
      container.id = containerId;
      container.setAttribute('data-tent-configurator', 'true');
      document.body.appendChild(container);
    }

    // Set container styles
    container.style.width = width;
    container.style.height = height;
    container.style.display = 'flex';
    container.style.borderRadius = '8px';
    container.style.overflow = 'hidden';
    container.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';

    // Create iframe
    const iframe = document.createElement('iframe');
    iframe.src = EMBED_URL;
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';
    iframe.setAttribute('title', 'Tent Configurator');
    iframe.setAttribute('allow', 'camera; microphone');

    // Append iframe to container
    container.innerHTML = '';
    container.appendChild(iframe);

    // Setup message handlers
    const messageHandler = function (event) {
      // Basic origin check (can be enhanced with strict origin validation)
      if (typeof onReady === 'function' && event.data.type === 'ready') {
        onReady();
      } else if (typeof onExport === 'function' && event.data.type === 'export') {
        onExport(event.data.payload);
      } else if (typeof onCartUpdate === 'function' && event.data.type === 'cartUpdated') {
        onCartUpdate(event.data.payload);
      } else if (typeof onError === 'function' && event.data.type === 'error') {
        onError(new Error(event.data.payload?.message || 'Unknown error'));
      }
    };

    window.addEventListener('message', messageHandler);

    // Send configuration after iframe loads
    iframe.onload = function () {
      setTimeout(function () {
        iframe.contentWindow.postMessage(
          {
            type: 'config',
            payload: {
              theme,
              compact,
              hideHeader,
              hidePricing,
            },
          },
          DEFAULT_ORIGIN
        );
      }, 500);
    };

    // Return iframe reference with cleanup
    iframe.configurator = {
      destroy: function () {
        window.removeEventListener('message', messageHandler);
        container.remove();
      },
      sendMessage: function (type, payload) {
        iframe.contentWindow.postMessage({ type, payload }, DEFAULT_ORIGIN);
      },
      getConfig: function () {
        return {
          theme,
          compact,
          hideHeader,
          hidePricing,
        };
      },
    };

    return iframe;
  }

  /**
   * Global TentConfigurator object
   */
  window.TentConfigurator = {
    version: EMBED_VERSION,
    create: createConfigurator,

    /**
     * Send message to an embed iframe
     */
    sendMessage: function (iframe, type, payload) {
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({ type, payload }, DEFAULT_ORIGIN);
      }
    },

    /**
     * Generate embed code snippet
     */
    generateHTML: function (options = {}) {
      const config = JSON.stringify(options, null, 2).replace(/"/g, "'");
      return `<div id="tent-configurator" style="width: 100%; height: 600px;"></div>
<script>
  TentConfigurator.create(${config});
</script>`;
    },
  };

  // Auto-initialize embeds with data-tent-configurator attribute
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-tent-configurator]').forEach(function (el) {
      const options = {
        containerId: el.id || 'tent-configurator',
        width: el.getAttribute('data-width') || '100%',
        height: el.getAttribute('data-height') || '600px',
        theme: el.getAttribute('data-theme') || 'light',
        compact: el.getAttribute('data-compact') === 'true',
        hideHeader: el.getAttribute('data-hide-header') === 'true',
        hidePricing: el.getAttribute('data-hide-pricing') === 'true',
      };
      createConfigurator(options);
    });
  });
})(window);
