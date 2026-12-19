/**
 * Main Configurator Page
 * Integrates 2D editor, 3D preview, and control panels
 */

import { useEffect, useRef, useState } from 'react';
import { Canvas2D } from '../components/editor/Canvas2D';
import { TextEditor } from '../components/editor/TextEditor';
import { ColorPicker } from '../components/editor/ColorPicker';
import { PricingPanel } from '../components/pricing/PricingPanel';
import { PDFExport } from '../components/pdf/PDFExport';
import { AddToCart } from '../components/cart/AddToCart';
import { CartSummary } from '../components/cart/CartSummary';
import TentViewer3D from '../components/three/TentViewer3D';
import { useConfigStore } from '../store/configStore';
import { createEmptyConfiguration } from '../utils/configurationUtils';
import { mockCanopyProduct } from '../data/mockData';
import './Configurator.css';

export function Configurator() {
  const {
    product,
    configuration,
    setProduct,
    setConfiguration,
    ui,
    setEditorMode,
    setActiveTab,
  } = useConfigStore();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const fabricCanvasRef = useRef<any>(null);

  // Initialize product and configuration on mount
  useEffect(() => {
    if (!product) {
      setProduct(mockCanopyProduct);
    }

    if (!configuration) {
      const defaultVariant = mockCanopyProduct.defaultVariantId;
      const newConfig = createEmptyConfiguration(mockCanopyProduct.id, defaultVariant);
      setConfiguration(newConfig);
    }
  }, [product, configuration, setProduct, setConfiguration]);

  if (!product || !configuration) {
    return <div className="configurator-loading">Loading...</div>;
  }

  const editorMode = ui.editor.mode;

  return (
    <div className="configurator-wrapper">
      {/* Header */}
      <header className="configurator-header">
        <div className="header-left">
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
          <h1>Tent Configurator</h1>
        </div>

        <div className="header-right">
          {/* View Mode Buttons */}
          <div className="mode-buttons">
            <button
              className={`mode-btn ${editorMode === '2d' ? 'active' : ''}`}
              onClick={() => setEditorMode('2d')}
              title="2D Editor View"
            >
              2D
            </button>
            <button
              className={`mode-btn ${editorMode === '3d' ? 'active' : ''}`}
              onClick={() => setEditorMode('3d')}
              title="3D Preview View"
            >
              3D
            </button>
            <button
              className={`mode-btn ${editorMode === 'split' ? 'active' : ''}`}
              onClick={() => setEditorMode('split')}
              title="Split View"
            >
              Split
            </button>
          </div>

          <div className="product-info">
            <span className="product-name">{product.name}</span>
            <select className="variant-select">
              {product.variants.map((variant) => (
                <option key={variant.id} value={variant.id}>
                  {variant.name} - ${variant.basePrice}
                </option>
              ))}
            </select>
          </div>

          <CartSummary />
        </div>
      </header>

      <div className="configurator-layout">
        {/* Sidebar - Control Panels */}
        <aside className={`configurator-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <div className="sidebar-header">
            <h2>Customize</h2>
          </div>

          {/* Tab Navigation */}
          <div className="tab-navigation">
            <button
              className={`tab-btn ${ui.activeTab === 'customization' ? 'active' : ''}`}
              onClick={() => setActiveTab('customization')}
            >
              Design
            </button>
            <button
              className={`tab-btn ${ui.activeTab === 'pricing' ? 'active' : ''}`}
              onClick={() => setActiveTab('pricing')}
            >
              Colors
            </button>
            <button
              className={`tab-btn ${ui.activeTab === 'preview' ? 'active' : ''}`}
              onClick={() => setActiveTab('preview')}
            >
              Pricing
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {ui.activeTab === 'customization' && <TextEditor />}
            {ui.activeTab === 'pricing' && <ColorPicker />}
            {ui.activeTab === 'preview' && (
              <div className="tab-content-panel">
                <PricingPanel />
                <AddToCart />
                <PDFExport fabricCanvasRef={fabricCanvasRef} />
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="configurator-main">
          {/* 2D/3D/Split Views */}
          <div className="editor-container">
            {/* 2D Editor */}
            {(editorMode === '2d' || editorMode === 'split') && (
              <div className={`editor-pane ${editorMode === 'split' ? 'half' : 'full'}`}>
                <div className="pane-header">
                  <h3>2D Design Editor</h3>
                  <small>Drag to move • Scroll to resize • Click to select</small>
                </div>
                <Canvas2D ref={fabricCanvasRef} width={500} height={400} />
              </div>
            )}

            {/* 3D Preview */}
            {(editorMode === '3d' || editorMode === 'split') && (
              <div className={`editor-pane ${editorMode === 'split' ? 'half' : 'full'}`}>
                <div className="pane-header">
                  <h3>3D Preview</h3>
                  <small>Drag to rotate • Scroll to zoom</small>
                </div>
                <div className="three-viewer-container">
                  <TentViewer3D
                    fabricCanvasRef={fabricCanvasRef}
                    syncEnabled={true}
                    resolution="high"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Summary Panel */}
          <div className="summary-panel">
            <div className="summary-item">
              <span className="summary-label">Text Elements:</span>
              <span className="summary-value">
                {configuration.elements.filter((el) => el.type === 'text').length}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Images:</span>
              <span className="summary-value">
                {configuration.elements.filter((el) => el.type === 'image').length}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Colors Modified:</span>
              <span className="summary-value">
                {configuration.colors.outerFabric !== '#2563eb' ? 'Yes' : 'No'}
              </span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Configurator;
