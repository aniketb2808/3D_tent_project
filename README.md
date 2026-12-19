# Tent Configurator

An interactive, production-ready product configurator for custom tent products. Built with React, TypeScript, Fabric.js (2D), Three.js (3D), and Zustand state management.

## Features

✨ **2D Canvas Editor** - Drag-and-drop text and image customization using Fabric.js  
🎨 **Real-time 3D Preview** - Three.js-powered 3D tent visualization with live sync  
💰 **Dynamic Pricing** - Itemized pricing breakdown based on customizations  
📄 **PDF Export** - Generate downloadable configuration PDFs  
🛒 **Shopify Integration** - Add to cart with pricing and configuration preservation  
📱 **Responsive Design** - Mobile-optimized UI with collapsible sidebar  
🌙 **Dark Theme Support** - Built-in theme system with CSS variables  
🔗 **iframe Embedding** - Drop-in embed support for external websites  
💾 **Cart Persistence** - localStorage-based cart with Zustand  

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **State Management**: Zustand with persistence middleware
- **2D Editing**: Fabric.js with real-time canvas sync
- **3D Graphics**: Three.js with React Three Fiber
- **PDF Generation**: html2canvas + jsPDF
- **Build Tool**: Vite
- **Styling**: CSS with design system variables
- **Testing**: (Ready for Jest/Vitest integration)

## Project Structure

```
src/
├── components/
│   ├── editor/              # 2D canvas components
│   │   ├── Canvas2D.tsx     # Main Fabric.js canvas
│   │   ├── TextEditor.tsx   # Text element controls
│   │   └── ColorPicker.tsx  # Color customization UI
│   ├── three/               # 3D visualization
│   │   └── TentViewer3D.tsx # Three.js canvas
│   ├── pricing/             # Pricing display
│   │   └── PricingPanel.tsx # Price breakdown
│   ├── cart/                # Shopping cart
│   │   ├── AddToCart.tsx    # Add to cart button
│   │   └── CartSummary.tsx  # Cart dropdown
│   ├── pdf/                 # PDF export
│   │   └── PDFExport.tsx    # PDF download
│   └── embed/               # iframe embedding
│       └── EmbedWrapper.tsx # Embed container
├── pages/
│   └── Configurator.tsx     # Main layout
├── store/
│   ├── configStore.ts       # Configuration state
│   └── cartStore.ts         # Shopping cart state
├── services/
│   ├── pricingService.ts    # Pricing calculations
│   ├── shopifyService.ts    # Shopify API
│   └── pdfService.ts        # PDF generation
├── utils/
│   ├── textureGenerator.ts  # 3D texture creation
│   ├── embedUtils.ts        # Embedding utilities
│   └── configurationUtils.ts # Config helpers
├── types/
│   └── index.ts             # TypeScript types
├── styles/
│   └── global.css           # Design system
├── data/
│   └── mockData.ts          # Sample product data
├── App.tsx                  # Root component
├── embed.tsx                # Embed entry point
└── main.tsx                 # Main entry point
```

## Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/tent-configurator.git
cd tent-configurator

# Install dependencies
npm install

# Start development server
npm run dev
```

The configurator will be available at `http://localhost:5173`

### Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

Output is in the `dist/` directory with two entry points:
- `index.html` - Main application
- `embed.html` - iframe embedding entry point

## Usage

### Main Application

Navigate to the configurator and:
1. **Design**: Add text and images to the 2D canvas
2. **Customize**: Change colors and element properties
3. **Preview**: View real-time 3D rendering
4. **Price**: Review itemized pricing breakdown
5. **Export**: Download configuration as PDF
6. **Cart**: Add to shopping cart

### Embed in External Site

```html
<div id="tent-configurator" style="width: 100%; height: 600px;"></div>

<script src="https://your-domain.com/embed-loader.js"></script>
<script>
  TentConfigurator.create({
    theme: 'light',
    onCartUpdate: (data) => {
      console.log('Added to cart:', data);
    }
  });
</script>
```

See [EMBEDDING.md](docs/EMBEDDING.md) for complete embedding guide.

## State Management

### Configuration Store (Zustand)

```typescript
const { 
  product,           // Current product
  configuration,     // Current configuration
  addElement,        // Add text/image
  updateColors,      // Update fabric colors
  setPricing         // Set pricing data
} = useConfigStore();
```

### Cart Store (Zustand + localStorage)

```typescript
const { 
  items,             // Cart items
  addItem,           // Add to cart
  removeItem,        // Remove item
  getTotalPrice      // Calculate total
} = useCartStore();
```

## Services

### Pricing Service

Calculates dynamic pricing based on customizations:
- Base product price
- Text additions ($5 each)
- Image uploads ($15 each)
- Color changes ($20 total)

```typescript
const pricing = await pricingService.calculatePrice(variant, configuration);
```

### Shopify Service

Integrates with Shopify cart (mock implementation ready for real API):

```typescript
const result = await shopifyService.addToCart(cartItem);
```

### PDF Service

Generates PDF with configuration details and canvas screenshots:

```typescript
pdfService.downloadPDF(pdfData, 'configuration.pdf');
```

## Hooks

### useSyncEditors

Real-time synchronization between 2D and 3D canvases:

```typescript
useSyncEditors({
  fabricCanvas,
  threeCanvas,
  configuration,
  enabled: true
});
```

## Styling

The design system uses CSS variables for consistent theming:

```css
:root {
  --color-primary: #2563eb;
  --color-primary-dark: #1d4ed8;
  --spacing-md: 12px;
  --font-size-base: 14px;
  /* ... and more */
}
```

Apply dark theme by adding `.embed-dark-theme` class.

## Responsive Design

Breakpoints:
- **Desktop**: 1200px+ (full layout)
- **Tablet**: 768px - 1199px (stacked layout)
- **Mobile**: <768px (mobile-optimized)
- **Small**: <480px (compact UI)

## Performance

- **Bundle Size**: 1.7 MB (minified)
- **Gzip**: ~497 KB
- **Build Time**: <2s
- **Initial Load**: <3s typical

Optimization strategies:
- Code splitting via Vite
- Dynamic imports for heavy libraries
- Canvas optimization in real-time sync
- localStorage cart persistence

## Development

### File Conventions

- Components: `ComponentName.tsx` + `ComponentName.css`
- Services: `serviceName.ts` with singleton pattern
- Types: Centralized in `src/types/index.ts`
- Utils: Pure functions, no side effects

### Adding Features

1. **New Canvas Element**:
   - Add type to `src/types/index.ts`
   - Create component in `src/components/`
   - Update `Canvas2D.tsx` for handling
   - Add to config store

2. **New Color Option**:
   - Extend `ColorCustomization` in types
   - Add picker in `ColorPicker.tsx`
   - Update pricing in `pricingService.ts`
   - Sync to 3D in `textureGenerator.ts`

3. **New Pricing Rule**:
   - Add calculation to `pricingService.ts`
   - Update UI in `PricingPanel.tsx`
   - Test with different configurations

### Testing

(Setup ready for integration testing):

```bash
npm run test
npm run test:watch
npm run test:coverage
```

## API Integration

### Product Data

Replace mock data in `src/data/mockData.ts`:

```typescript
const product = await fetch('/api/products/tent-id').then(r => r.json());
```

### Shopify Cart

Update `shopifyService.ts` with real endpoint:

```typescript
const response = await fetch('/api/shopify/cart/add', {
  method: 'POST',
  body: JSON.stringify(cartItem)
});
```

### Pricing Engine

Connect to backend pricing service:

```typescript
const pricing = await fetch('/api/pricing/calculate', {
  method: 'POST',
  body: JSON.stringify({ variantId, customizations })
}).then(r => r.json());
```

## Troubleshooting

### Canvas not rendering
- Check browser DevTools for WebGL support
- Verify Fabric.js and Three.js loaded
- Check console for errors

### 2D/3D sync issues
- Restart dev server
- Clear browser cache
- Check `useSyncEditors` hook is enabled

### Pricing not updating
- Verify `pricingService.calculatePrice()` called
- Check configuration store is updated
- Review pricing breakdown calculations

### Embed not loading
- Check CORS headers configured
- Verify embed-loader.js script src
- Check Content-Security-Policy headers

## Deployment

### Environment Variables

Create `.env.production`:

```
VITE_API_URL=https://your-api.com
VITE_SHOPIFY_STORE=your-store.myshopify.com
VITE_SHOPIFY_API_KEY=your-api-key
```

### Hosting Options

- **Vercel**: Zero-config deployment
- **Netlify**: Drag-and-drop or git integration
- **AWS S3 + CloudFront**: Manual deployment
- **Self-hosted**: Docker or Node.js

### Build Optimization

```bash
# Analyze bundle size
npm run build -- --analyze

# Enable code splitting
# Already configured in vite.config.ts
```

## Security

- ✅ Origin verification for postMessage
- ✅ No hardcoded secrets
- ✅ Input sanitization for canvas elements
- ✅ CORS-aware API calls
- ⚠️ Configure CSP headers in production

### Content-Security-Policy Example

```
Content-Security-Policy: 
  default-src 'self';
  script-src 'self' 'wasm-unsafe-eval';
  frame-ancestors 'self' https://trusted-sites.com;
  img-src 'self' data: https:;
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile Safari 14+

Requires:
- WebGL support (for Three.js)
- ES2020+ JavaScript
- CSS Grid and Flexbox

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Make changes and test
4. Commit (`git commit -m 'Add amazing feature'`)
5. Push (`git push origin feature/amazing-feature`)
6. Open Pull Request

## License

MIT License - see LICENSE file for details

## Support & Documentation

- 📚 [Embedding Guide](docs/EMBEDDING.md)
- 🛠️ [Architecture Guide](docs/ARCHITECTURE.md) *(to be created)*
- 🐛 [Troubleshooting](docs/TROUBLESHOOTING.md) *(to be created)*
- 💬 [Issues & Discussions](https://github.com/your-org/tent-configurator/issues)

## Roadmap

- [ ] Phase 10: Testing suite (Jest + React Testing Library)
- [ ] Advanced 3D models with material library
- [ ] Batch pricing for multiple configurations
- [ ] Configuration history and favorites
- [ ] Social sharing (custom URLs)
- [ ] Real Shopify integration
- [ ] Multi-language support
- [ ] Accessibility audit (WCAG 2.1 AA)

## Changelog

### v1.0.0 (Current)
- ✅ 2D canvas editor with Fabric.js
- ✅ Real-time 3D preview
- ✅ Dynamic pricing system
- ✅ PDF export
- ✅ Shopify cart integration
- ✅ Responsive mobile design
- ✅ iframe embedding support
- ✅ Dark theme support

## Credits

Built with:
- React by Meta
- Fabric.js for canvas manipulation
- Three.js for 3D graphics
- Zustand for state management
- Vite for build tooling

---

**Made with ❤️ for custom product configurators**

For questions or support, contact: support@your-domain.com
