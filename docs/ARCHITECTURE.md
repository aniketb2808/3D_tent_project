# Tent Configurator - Architecture Guide

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser / Electron                       │
├─────────────────────────────────────────────────────────────┤
│  UI Layer (React Components)                                │
│  ├── Configurator.tsx (Main Page)                          │
│  ├── Canvas2D (Fabric.js)                                  │
│  ├── TentViewer3D (Three.js)                               │
│  ├── PricingPanel, AddToCart, PDFExport, etc.             │
│  └── EmbedWrapper (for iframe embedding)                   │
├─────────────────────────────────────────────────────────────┤
│  State Management (Zustand)                                 │
│  ├── configStore (product, configuration, UI state)        │
│  └── cartStore (cart items, persistence)                   │
├─────────────────────────────────────────────────────────────┤
│  Services Layer                                             │
│  ├── pricingService (calculations)                          │
│  ├── shopifyService (cart integration)                      │
│  ├── pdfService (PDF generation)                            │
│  └── embedUtils (embedding utilities)                       │
├─────────────────────────────────────────────────────────────┤
│  Utilities & Hooks                                          │
│  ├── textureGenerator (3D texture creation)                 │
│  ├── useSyncEditors (2D/3D synchronization)                │
│  ├── configurationUtils (helpers)                           │
│  └── embedUtils (iframe communication)                      │
├─────────────────────────────────────────────────────────────┤
│  External APIs (via Services)                               │
│  ├── Shopify API (cart, products)                          │
│  ├── Backend Pricing Service                                │
│  └── File Storage (PDF, images)                             │
└─────────────────────────────────────────────────────────────┘
```

## Component Hierarchy

```
App.tsx
└── Configurator.tsx (Main Page)
    ├── Header
    │   ├── Title & Sidebar Toggle
    │   ├── Mode Buttons (2D/3D/Split)
    │   ├── Product Info & Variant Selector
    │   └── CartSummary (dropdown)
    ├── Layout (Sidebar + Main)
    │   ├── Sidebar (Control Panels)
    │   │   ├── Tab Navigation (Customization / Colors / Pricing)
    │   │   ├── Tab: Customization
    │   │   │   └── TextEditor
    │   │   ├── Tab: Colors
    │   │   │   └── ColorPicker
    │   │   └── Tab: Pricing
    │   │       ├── PricingPanel
    │   │       ├── AddToCart
    │   │       └── PDFExport
    │   └── Main Content
    │       ├── Editor Container
    │       │   ├── Pane: 2D (Canvas2D with Fabric.js)
    │       │   └── Pane: 3D (TentViewer3D with Three.js)
    │       └── Summary Panel
    └── EmbedWrapper (when embedded in iframe)
```

## State Flow

### Configuration Store

```
┌──────────────────────────────────┐
│   useConfigStore (Zustand)       │
├──────────────────────────────────┤
│ State:                           │
│  • product: Product              │
│  • configuration: Config         │
│  • pricing: PricingData          │
│  • ui: UIState                   │
│  • isLoading, error              │
├──────────────────────────────────┤
│ Actions:                         │
│  • setProduct()                  │
│  • setConfiguration()            │
│  • addElement()                  │
│  • updateColors()                │
│  • setUIState()                  │
│  • etc.                          │
└──────────────────────────────────┘
         ↓
    Canvas2D ← Updates
         ↓
    Configuration
    persists via
    localStorage
```

### Cart Store

```
┌──────────────────────────────────┐
│   useCartStore (Zustand)         │
├──────────────────────────────────┤
│ State:                           │
│  • items: CartItem[]             │
│  • cartId: string                │
│  • createdAt, updatedAt          │
├──────────────────────────────────┤
│ Actions:                         │
│  • addItem()                     │
│  • removeItem()                  │
│  • getTotalPrice()               │
│  • getItemCount()                │
├──────────────────────────────────┤
│ Persistence:                     │
│  • localStorage (tent-cart-storage)
└──────────────────────────────────┘
         ↓
    Cart data persists
    across sessions
```

## Data Flow Diagrams

### Add to Cart Flow

```
User clicks "Add to Cart"
        ↓
AddToCart.tsx validates
        ↓
Shopify service validates config
        ↓
Pricing service calculates price
        ↓
Create CartItem object
        ↓
Add to Shopify (async)
        ↓
Add to local cart store (Zustand)
        ↓
Update UI with success message
        ↓
Cart persists to localStorage
```

### 2D/3D Sync Flow

```
User modifies 2D canvas
        ↓
Canvas2D emits 'object:modified'
        ↓
configStore updates configuration
        ↓
useSyncEditors hook detects change
        ↓
textureGenerator creates 3D texture
        ↓
TentViewer3D updates mesh
        ↓
Real-time preview rendered
```

### PDF Export Flow

```
User clicks "Export PDF"
        ↓
Capture 2D canvas as PNG
        ↓
Attempt to capture 3D canvas
        ↓
Get current pricing data
        ↓
pdfService generates PDF
        ↓
Include configuration details
        ↓
Include images in PDF
        ↓
Download to user device
```

## Type System

### Core Types

```typescript
// Product definition
interface Product {
  id: string;
  name: string;
  variants: ProductVariant[];
  defaultVariantId: string;
}

// Configuration state
interface TentConfiguration {
  id: string;
  productId: string;
  variantId: string;
  colors: ColorCustomization;
  elements: CustomizationElement[]; // Text or Image
  createdAt: Date;
  updatedAt: Date;
}

// Pricing breakdown
interface PricingBreakdown {
  basePrice: number;
  customizationCosts: {
    text?: number;
    images?: number;
    colorChanges?: number;
  };
  subtotal: number;
  tax?: number;
  total: number;
}

// Cart item with full context
interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  customization: TentConfiguration;
  pricing: PricingData;
  metadata?: Record<string, any>;
  addedAt?: Date;
}
```

## Service Architecture

### Pricing Service

```
pricingService.calculatePrice(variant, configuration)
  ├── Get base price from variant
  ├── Count text elements × $5
  ├── Count image elements × $15
  ├── Count color changes × $20
  ├── Calculate subtotal
  ├── Apply tax if applicable
  └── Return PricingBreakdown
```

### Shopify Service

```
shopifyService.addToCart(item)
  ├── Validate configuration
  ├── Serialize data for API
  ├── POST to /api/shopify/cart/add
  ├── Handle response
  └── Return ApiResponse
```

### PDF Service

```
pdfService.downloadPDF(pdfData, filename)
  ├── Create jsPDF instance
  ├── Add title & metadata
  ├── Add configuration details
  ├── Add 2D canvas image
  ├── Add 3D preview image (if available)
  ├── Add pricing breakdown
  ├── Render table with items
  └── Trigger download
```

## Rendering Pipeline

### 2D Canvas (Fabric.js)

```
Canvas initialization
  ├── Create Fabric canvas with options
  ├── Set dimensions and background
  ├── Attach event listeners
  └── Ready for editing

User adds element
  ├── Create TextElement or ImageElement
  ├── Add to Fabric canvas
  ├── Sync to configStore
  ├── Emit object:added event
  └── Auto-select element

User modifies element
  ├── Fabric emits object:modified
  ├── Extract position, rotation, style
  ├── Update configStore
  ├── Trigger 2D/3D sync
  └── Update 3D preview
```

### 3D Canvas (Three.js)

```
Scene initialization
  ├── Create Three.js scene
  ├── Add camera and renderer
  ├── Create tent mesh (box geometry)
  ├── Add lighting (ambient + directional)
  ├── Add OrbitControls
  └── Animate loop

Texture generation (from 2D)
  ├── Render Fabric canvas to texture
  ├── Create canvas texture object
  ├── Apply to tent material
  ├── Auto-dispose old texture
  └── Render frame

Real-time animation
  ├── requestAnimationFrame
  ├── Update camera if needed
  ├── Render frame
  └── Repeat 60fps
```

## Responsive Design Strategy

```
Desktop (>1200px)
├── Sidebar (320px fixed)
├── 2D and 3D side-by-side
├── Full controls visible
└── Summary panel full width

Tablet (768-1200px)
├── Sidebar collapsible (toggle button)
├── Stacked layout (2D above 3D)
├── Reduced padding
└── Responsive sidebar height

Mobile (<768px)
├── Sidebar auto-toggle
├── Single column layout
├── Compact controls
├── Smaller fonts and spacing
└── Touch-friendly buttons

Small Phone (<480px)
├── Minimal padding
├── Stacked header
├── Compact mode enabled
├── Optimized for single column
└── Hamburger menu only
```

## Embedding Architecture

### iframe Communication Protocol

```
Parent Website
        │
        ├─ postMessage({type: 'config', payload: {...}})
        │                    ↓
        └─ Receives postMessage({type: 'ready'})
        
iframe (Configurator)
        ├─ Listen for messages
        ├─ Apply configuration
        ├─ Notify parent when ready
        ├─ Notify parent on events
        └─ Send data back via postMessage
```

### Message Types

```typescript
// Parent → iframe
{ type: 'config', payload: EmbedConfig }
{ type: 'export' }
{ type: 'addToCart', payload: CartData }

// iframe → Parent
{ type: 'ready', payload: { version: '1.0' } }
{ type: 'export', payload: ExportData }
{ type: 'cartUpdated', payload: CartItem }
{ type: 'error', payload: { message: string } }
```

## Performance Optimization

### Bundle Size

```
Main app: 1.7 MB (minified)
  ├── Three.js + React Three Fiber: ~600KB
  ├── Fabric.js: ~200KB
  ├── html2canvas + jsPDF: ~230KB
  ├── Application code: ~200KB
  └── Dependencies: ~400KB

Gzip compressed: ~497 KB
Modern browsers: ~50-100 KB additional (on first load)
```

### Real-time Sync Optimization

```
2D modification
  ├── Debounce: 100ms
  ├── Only sync if changed
  ├── Batch updates
  └── Skip 3D update if not visible

3D rendering
  ├── requestAnimationFrame (60fps max)
  ├── Frustum culling
  ├── LOD (level of detail)
  └── Lazy load textures
```

### Storage Optimization

```
localStorage usage:
  ├── Cart: ~5-50 KB per configuration
  ├── Recent configs: Optional
  └── UI preferences: <5 KB

Automatic cleanup:
  ├── Old carts after 30 days
  ├── Duplicate entries removed
  └── Compression if needed
```

## Error Handling

### Strategy

```
User Action
    ↓
Try/Catch wrapper
    ↓
Validation checks
    ↓
API call with timeout
    ↓
Success?
├─ Yes → Update state
└─ No → Show error message
        ├── Log to console
        ├── Notify user
        └── Suggest recovery
```

### Common Error Scenarios

```
Configuration validation fails
  → Show "Invalid configuration" message
  → Highlight missing/invalid fields

Shopify API unavailable
  → Cache in localStorage
  → Retry on next attempt
  → Show offline mode message

PDF generation fails
  → Fallback to image download
  → Show simplified PDF option
  → Log error details

3D rendering unsupported
  → Show 2D preview only
  → Display browser compatibility info
  → Offer WebGL diagnostics
```

## Accessibility Architecture

### Keyboard Navigation

```
Tab flow:
  Header (buttons, selects)
    ↓
  Sidebar (tabs, controls)
    ↓
  Main content (canvas, preview)
    ↓
  Summary panel

ARIA labels on:
  • Canvas controls
  • Sidebar toggles
  • Mode buttons
  • Add to cart
  • PDF export
```

### Screen Reader Support

```
Semantic HTML:
  ├── <header> for top bar
  ├── <aside> for sidebar
  ├── <main> for content
  └── <footer> for summary

ARIA attributes:
  ├── aria-label for icon buttons
  ├── aria-pressed for toggles
  ├── role="tablist" for tabs
  └── aria-live for status messages
```

## Security Architecture

### Input Validation

```
Text Elements
  ├── Max length: 500 chars
  ├── No HTML/scripts allowed
  └── Sanitize special chars

Image uploads
  ├── File type validation
  ├── Size limits (< 5MB)
  ├── Scan for MIME type
  └── Handle corrupted files

API requests
  ├── CORS validation
  ├── Origin verification
  ├── Timeout: 30s
  └── Retry with backoff
```

### Data Protection

```
Cart data
  ├── localStorage encryption (optional)
  ├── No sensitive data stored locally
  ├── Send encrypted over HTTPS only
  └── Clear on logout

PDF export
  ├── Generated client-side only
  ├── No data sent to server
  ├── Temporary canvas cleanup
  └── Memory release after download

Configuration
  ├── No PII in configurations
  ├── User data not tracked
  ├── GDPR-ready architecture
  └── Easy data export/deletion
```

## Testing Architecture

### Unit Tests

```
Services/
  ├── pricingService.test.ts
  ├── shopifyService.test.ts
  └── pdfService.test.ts

Utils/
  ├── configurationUtils.test.ts
  ├── textureGenerator.test.ts
  └── embedUtils.test.ts
```

### Component Tests

```
Components/
  ├── Canvas2D.test.tsx
  ├── TentViewer3D.test.tsx
  ├── AddToCart.test.tsx
  ├── CartSummary.test.tsx
  └── PricingPanel.test.tsx
```

### Integration Tests

```
Flows/
  ├── add-to-cart-flow.test.tsx
  ├── 2d-3d-sync.test.tsx
  ├── pdf-export.test.tsx
  └── embedding.test.tsx
```

---

For implementation details, see specific component documentation in code comments.
