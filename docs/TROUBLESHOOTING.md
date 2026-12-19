# Tent Configurator - Troubleshooting Guide

## Common Issues

### Canvas Not Rendering

#### Issue: Blank white canvas or "undefined canvas" error

**Symptoms:**
- Canvas area is empty
- Console shows errors about canvas context
- Fabric.js not initializing

**Solutions:**

1. **Check WebGL Support**
   ```javascript
   // Test WebGL in browser console
   const canvas = document.createElement('canvas');
   const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
   console.log('WebGL supported:', !!gl);
   ```

2. **Verify Fabric.js is Loaded**
   - Check Network tab in DevTools
   - Look for `fabric.min.js` being loaded
   - If missing, check import statement in Canvas2D.tsx

3. **Check Canvas Ref**
   ```typescript
   // In browser console
   console.log(document.querySelector('canvas'));
   ```

4. **Clear Cache and Restart**
   ```bash
   rm -rf node_modules/.vite
   npm run dev
   ```

#### Issue: "Cannot read property 'toDataURL' of null"

**Symptoms:**
- Error when exporting PDF
- Error when capturing canvas
- fabricCanvasRef is null

**Solutions:**

1. **Verify ref is passed correctly**
   ```typescript
   // In Configurator.tsx
   <Canvas2D ref={fabricCanvasRef} width={500} height={400} />
   <PDFExport fabricCanvasRef={fabricCanvasRef} />
   ```

2. **Check forwardRef implementation**
   ```typescript
   export const Canvas2D = forwardRef<any, Canvas2DProps>(
     function Canvas2D(props, ref) { ... }
   );
   ```

3. **Wait for initialization**
   ```typescript
   useEffect(() => {
     if (!fabricCanvasRef.current?.getObjects) {
       console.warn('Canvas not ready yet');
       return;
     }
   }, []);
   ```

---

### 3D Preview Not Working

#### Issue: 3D pane shows black or no model

**Symptoms:**
- Black canvas in 3D preview
- No tent model visible
- WebGL console errors

**Solutions:**

1. **Check WebGL Context**
   ```javascript
   // In browser console
   const scene = new THREE.Scene();
   const camera = new THREE.Camera();
   console.log('Three.js initialized successfully');
   ```

2. **Verify Three.js is Loaded**
   - Check imports in TentViewer3D.tsx
   - Verify `@react-three/fiber` is installed
   - Check for version conflicts

3. **Enable WebGL Debugging**
   ```typescript
   // Add to TentViewer3D.tsx
   const renderer = new THREE.WebGLRenderer({
     antialias: true,
     alpha: true,
     powerPreference: 'high-performance',
     precision: 'highp'
   });
   console.log('WebGL capabilities:', renderer.capabilities);
   ```

4. **Check Lighting**
   ```typescript
   // Ensure lights are added
   const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
   const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
   scene.add(ambientLight);
   scene.add(directionalLight);
   ```

#### Issue: 2D changes not reflecting in 3D

**Symptoms:**
- 2D canvas updates but 3D doesn't change
- Sync seems one-way only
- Colors not updating in 3D

**Solutions:**

1. **Check useSyncEditors Hook**
   ```typescript
   const { syncEnabled } = useSyncEditors({
     fabricCanvas,
     threeCanvas,
     configuration,
     enabled: true
   });
   console.log('Sync enabled:', syncEnabled);
   ```

2. **Verify textureGenerator**
   ```typescript
   const texture = generateTextureFromCanvas(fabricCanvas);
   if (!texture) {
     console.warn('Texture generation failed');
   }
   ```

3. **Check Configuration Updates**
   ```typescript
   useEffect(() => {
     console.log('Configuration changed:', configuration);
     // Trigger 3D update
   }, [configuration]);
   ```

4. **Restart Sync**
   - Toggle between 2D/3D/Split view
   - This can reinitialize sync hooks

---

### Pricing Issues

#### Issue: Pricing not calculating or showing zero

**Symptoms:**
- Price always shows $0
- Pricing panel blank
- No itemized breakdown

**Solutions:**

1. **Verify Pricing Service**
   ```typescript
   // Test in browser console
   import { pricingService } from './services/pricingService';
   
   const pricing = await pricingService.calculatePrice(variant, config);
   console.log('Pricing:', pricing);
   ```

2. **Check Configuration State**
   ```typescript
   const { configuration } = useConfigStore();
   console.log('Current config:', configuration);
   console.log('Elements:', configuration.elements.length);
   console.log('Colors:', configuration.colors);
   ```

3. **Verify Variant Data**
   ```typescript
   const { product } = useConfigStore();
   console.log('Variants:', product?.variants);
   ```

4. **Check Pricing Calculations**
   ```typescript
   // In pricingService.ts, add logging
   console.log('Base price:', variant.basePrice);
   console.log('Text count:', textCount);
   console.log('Image count:', imageCount);
   console.log('Total:', total);
   ```

#### Issue: "NaN" in price display

**Symptoms:**
- Price shows as NaN
- Calculations return undefined
- Math operations fail

**Solutions:**

1. **Add Type Guards**
   ```typescript
   const basePrice = variant?.basePrice ?? 0;
   const totalPrice = Number.isFinite(total) ? total : 0;
   ```

2. **Verify Number Parsing**
   ```typescript
   console.log(typeof basePrice); // Should be 'number'
   console.log(typeof textCount); // Should be 'number'
   ```

3. **Check Default Values**
   ```typescript
   const pricing = {
     basePrice: 0,
     customizationCosts: {
       text: 0,
       images: 0,
       colorChanges: 0
     },
     subtotal: 0,
     total: 0
   };
   ```

---

### Cart & Shopping Issues

#### Issue: Items not adding to cart

**Symptoms:**
- "Add to cart" button does nothing
- Loading spinner freezes
- No success/error message

**Solutions:**

1. **Check Configuration Validation**
   ```typescript
   const result = await shopifyService.validateConfiguration(configuration);
   if (!result.success) {
     console.error('Validation error:', result.error);
   }
   ```

2. **Verify Shopify Service**
   ```typescript
   const cartResult = await shopifyService.addToCart(item);
   if (!cartResult.success) {
     console.error('Cart error:', cartResult.error);
   }
   ```

3. **Check Cart Store**
   ```typescript
   const { items, addItem } = useCartStore();
   console.log('Current cart items:', items);
   console.log('Cart size:', items.length);
   ```

4. **Inspect Network Request**
   - Open DevTools Network tab
   - Look for `/api/shopify/cart/add` request
   - Check request/response payloads
   - Verify status code (200/201)

#### Issue: Cart not persisting after page reload

**Symptoms:**
- Cart empties on refresh
- Items lost
- localStorage not saving

**Solutions:**

1. **Check localStorage**
   ```javascript
   // In browser console
   const cart = localStorage.getItem('tent-cart-storage');
   console.log('Stored cart:', JSON.parse(cart));
   ```

2. **Verify Zustand Persistence**
   ```typescript
   // In cartStore.ts, check persist configuration
   persist(
     (set, get) => ({ ... }),
     {
       name: 'tent-cart-storage', // This key must match
     }
   )
   ```

3. **Clear Storage and Test**
   ```javascript
   localStorage.removeItem('tent-cart-storage');
   location.reload();
   ```

4. **Check Storage Quota**
   ```javascript
   navigator.storage?.estimate().then(estimate => {
     console.log('Storage used:', estimate.usage);
     console.log('Storage quota:', estimate.quota);
   });
   ```

#### Issue: Cart shows wrong total price

**Symptoms:**
- Price calculation incorrect
- Quantity not applied
- Tax not computed

**Solutions:**

1. **Debug Price Calculation**
   ```typescript
   const { getTotalPrice } = useCartStore();
   const items = useCartStore(state => state.items);
   
   console.log('Items:', items);
   items.forEach(item => {
     console.log('Item price:', item.pricing.breakdown.total);
     console.log('Item qty:', item.quantity);
     console.log('Line total:', item.pricing.breakdown.total * item.quantity);
   });
   console.log('Grand total:', getTotalPrice());
   ```

2. **Check Item Pricing**
   ```typescript
   const item = items[0];
   console.log('Pricing structure:', item.pricing);
   console.log('Breakdown:', item.pricing.breakdown);
   ```

3. **Verify Quantity Updates**
   ```typescript
   const { updateItem } = useCartStore();
   updateItem(itemId, { quantity: 5 });
   ```

---

### PDF Export Issues

#### Issue: PDF download fails or is empty

**Symptoms:**
- Download starts but file is empty
- Error during PDF generation
- PDF opens but shows blank pages

**Solutions:**

1. **Check Canvas Capture**
   ```typescript
   const canvasUrl = fabricCanvasRef.current?.toDataURL?.('image/png');
   if (!canvasUrl) {
     console.error('Canvas capture failed');
   } else {
     console.log('Canvas captured, size:', canvasUrl.length);
   }
   ```

2. **Verify PDF Service**
   ```typescript
   const pdfData = {
     configuration: {...},
     pricing: {...},
     images: {...},
     timestamp: new Date()
   };
   console.log('PDF data:', pdfData);
   pdfService.downloadPDF(pdfData, 'test.pdf');
   ```

3. **Check jsPDF is Loaded**
   ```javascript
   console.log(typeof jsPDF); // Should be 'function'
   console.log(typeof html2canvas); // Should be 'function'
   ```

4. **Test with Simple PDF**
   ```typescript
   import jsPDF from 'jspdf';
   
   const doc = new jsPDF();
   doc.text('Test', 10, 10);
   doc.save('test.pdf');
   ```

#### Issue: Images not appearing in PDF

**Symptoms:**
- PDF generated but images are missing
- 2D canvas doesn't show
- 3D preview blank

**Solutions:**

1. **Verify Canvas Data URL**
   ```typescript
   const url = fabricCanvasRef.current?.toDataURL?.('image/png');
   if (url) {
     // Test by creating an image
     const img = new Image();
     img.src = url;
     document.body.appendChild(img);
   }
   ```

2. **Check Data URL Validity**
   ```typescript
   const url = fabricCanvasRef.current?.toDataURL?.('image/png');
   console.log('URL prefix:', url?.substring(0, 50));
   console.log('URL valid:', url?.startsWith('data:image'));
   ```

3. **Increase Memory Limit**
   ```javascript
   // If canvas is very large, consider resizing
   const canvas = fabricCanvasRef.current;
   if (canvas.width > 2000 || canvas.height > 2000) {
     console.warn('Canvas very large, may cause memory issues');
   }
   ```

---

### Embedding Issues

#### Issue: Embed not loading in iframe

**Symptoms:**
- iframe shows blank or white
- No configurator visible
- Console errors about CORS or security

**Solutions:**

1. **Check iframe src**
   ```html
   <iframe src="https://your-domain.com/embed.html"></iframe>
   ```
   - Verify full HTTPS URL
   - Check domain is correct
   - Verify embed.html exists and is built

2. **Verify CORS Headers**
   ```
   Access-Control-Allow-Origin: *
   Access-Control-Allow-Methods: GET, POST, OPTIONS
   Access-Control-Allow-Headers: Content-Type
   ```

3. **Check Content-Security-Policy**
   ```
   frame-src https://your-domain.com;
   frame-ancestors 'self' https://trusted-sites.com;
   ```

4. **Test Direct URL**
   - Open embed.html directly in browser
   - Check if it loads and works
   - Verify in browser console for errors

#### Issue: postMessage communication not working

**Symptoms:**
- Configuration not applying in embed
- No response from iframe
- Events not firing

**Solutions:**

1. **Verify Origin Matching**
   ```typescript
   // Both parent and iframe must have same origin or
   // explicitly verify in EmbedWrapper.tsx
   if (event.origin !== window.location.origin) {
     console.warn('Origin mismatch:', event.origin);
   }
   ```

2. **Check Message Structure**
   ```javascript
   // Parent sends
   iframe.contentWindow.postMessage(
     { type: 'config', payload: {...} },
     'https://your-domain.com'
   );
   
   // iframe receives
   window.addEventListener('message', (event) => {
     console.log('Message received:', event.data);
   });
   ```

3. **Enable Debug Logging**
   ```typescript
   // Add to EmbedWrapper.tsx
   window.addEventListener('message', (event) => {
     console.log('postMessage event:', event);
     console.log('Type:', event.data.type);
   });
   ```

4. **Test with Simple Message**
   ```javascript
   const iframe = document.querySelector('iframe');
   iframe.contentWindow.postMessage({ test: true }, '*');
   ```

#### Issue: Embed styling is wrong

**Symptoms:**
- Colors not applying
- Layout broken in embed
- Parent site CSS bleeding into embed

**Solutions:**

1. **Check CSS Isolation**
   - Embed should use scoped styles
   - Verify global.css and Configurator.css are loaded
   - Check for CSS conflicts

2. **Apply Dark Theme**
   ```html
   <div data-tent-configurator data-theme="dark" ...></div>
   ```

3. **Test Container Sizing**
   ```html
   <div id="configurator" style="
     width: 100%;
     height: 600px;
     border: 1px solid red;
   "></div>
   ```

4. **Inspect Embed CSS**
   - Open DevTools in embed
   - Check computed styles
   - Verify CSS variables are set

---

### Performance Issues

#### Issue: Slow or laggy canvas editing

**Symptoms:**
- Dragging elements is sluggish
- 60fps not maintained
- CPU usage high

**Solutions:**

1. **Check Browser Performance**
   ```javascript
   // In browser console
   performance.mark('start');
   // ... perform action ...
   performance.mark('end');
   performance.measure('action', 'start', 'end');
   console.log(performance.getEntriesByName('action')[0].duration);
   ```

2. **Reduce Canvas Complexity**
   - Remove old elements
   - Limit text/image count
   - Simplify shapes

3. **Enable Hardware Acceleration**
   - Check GPU is being used
   - Update graphics drivers
   - Use Chrome instead of Firefox

4. **Profile with DevTools**
   - Open Performance tab
   - Record action
   - Look for bottlenecks

#### Issue: 3D rendering is slow

**Symptoms:**
- 3D preview has low fps
- Rotation feels laggy
- WebGL is not smooth

**Solutions:**

1. **Lower Rendering Quality**
   ```typescript
   const renderer = new THREE.WebGLRenderer({
     antialias: false, // Disable for better performance
     precision: 'lowp'
   });
   renderer.setPixelRatio(window.devicePixelRatio * 0.5);
   ```

2. **Reduce Mesh Complexity**
   - Simplify tent geometry
   - Use lower resolution textures
   - Reduce polygon count

3. **Enable Frame Rate Cap**
   ```typescript
   const MAX_FPS = 30; // or 60
   const frameTime = 1000 / MAX_FPS;
   let lastTime = 0;
   
   function animate(time) {
     if (time - lastTime >= frameTime) {
       renderer.render(scene, camera);
       lastTime = time;
     }
     requestAnimationFrame(animate);
   }
   ```

#### Issue: Large bundle size

**Symptoms:**
- Slow initial load
- Download size > 2MB
- Long build time

**Solutions:**

1. **Analyze Bundle**
   ```bash
   npm run build -- --analyze
   ```

2. **Enable Code Splitting**
   - Already configured in vite.config.ts
   - Check dist/ for separate chunks

3. **Lazy Load Components**
   ```typescript
   const TentViewer3D = lazy(() => import('./components/three/TentViewer3D'));
   ```

4. **Remove Unused Dependencies**
   ```bash
   npm prune
   npm audit
   ```

---

### Browser Compatibility

#### Issue: Works in Chrome but not other browsers

**Symptoms:**
- Firefox/Safari show errors
- Canvas not rendering in older Chrome
- WebGL not supported

**Solutions:**

1. **Check Browser Support**
   ```javascript
   const isWebGLSupported = () => {
     try {
       const canvas = document.createElement('canvas');
       return !!(window.WebGLRenderingContext && 
         (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
     } catch(e) {
       return false;
     }
   };
   ```

2. **Add Polyfills**
   ```bash
   npm install core-js
   ```

3. **Test on Target Browsers**
   - Chrome 90+
   - Firefox 88+
   - Safari 14+

---

## Getting Help

### Debug Information to Collect

```
1. Browser version and OS
2. Error message (full stack trace)
3. Steps to reproduce
4. Network tab (DevTools)
5. Console errors (DevTools)
6. Component state (React DevTools)
7. Screenshots/screen recording
```

### Where to Report Issues

- GitHub Issues: https://github.com/your-org/tent-configurator/issues
- Email: support@your-domain.com
- Documentation: See docs/ folder

### Quick Debug Checklist

- [ ] Clear browser cache
- [ ] Try incognito/private mode
- [ ] Update to latest browser version
- [ ] Verify JavaScript is enabled
- [ ] Check CORS headers
- [ ] Review console for errors
- [ ] Test in different browser
- [ ] Try different network (WiFi vs Mobile)

---

**Still stuck?** Create a detailed issue with the debug information above.
