/**
 * 2D Canvas Editor Component
 * Uses Fabric.js to provide interactive canvas editing.
 * Canvas dimensions are derived from the wrapper element via ResizeObserver
 * so the white canvas always fits neatly inside the dashed safe-zone border.
 */

import { useEffect, useRef, useState, forwardRef, useCallback } from 'react';
import { Canvas, FabricImage, FabricText } from 'fabric';
import { useConfigStore } from '../../store/configStore';
import { generateElementId } from '../../utils/configurationUtils';
import type { TextElement, ImageElement } from '../../types';
import './Canvas2D.css';

interface Canvas2DProps {
  disabled?: boolean;
}

export const Canvas2D = forwardRef<any, Canvas2DProps>(function Canvas2D(
  { disabled = false },
  ref
) {
  const canvasElRef   = useRef<HTMLCanvasElement>(null);
  const wrapperRef    = useRef<HTMLDivElement>(null);
  const fabricRef     = useRef<Canvas | null>(null);

  const { configuration, addElement, updateElement, removeElement, setSelectedElement, ui } =
    useConfigStore();

  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError]                 = useState<string | null>(null);

  // ─── Sync canvas objects → Zustand store ────────────────────────────────
  const syncToStore = useCallback(() => {
    if (!fabricRef.current || !configuration) return;
    fabricRef.current.forEachObject((obj: any) => {
      const elementId = obj.elementId;
      if (!elementId) return;
      try {
        if (obj.type === 'text' || obj.constructor?.name === 'FabricText') {
          updateElement(elementId, {
            position: { x: obj.left ?? 0, y: obj.top ?? 0 },
            style: {
              fontSize:   obj.fontSize   ?? 20,
              fontFamily: obj.fontFamily ?? 'Arial',
              fontWeight: obj.fontWeight ?? 'normal',
              color:      obj.fill       ?? '#000000',
              rotation:   obj.angle      ?? 0,
            },
          } as any);
        } else {
          updateElement(elementId, {
            position:   { x: obj.left ?? 0, y: obj.top ?? 0 },
            dimensions: { width: obj.width ?? 0, height: obj.height ?? 0 },
            rotation:   obj.angle   ?? 0,
            opacity:    obj.opacity ?? 1,
          } as any);
        }
      } catch (e) {
        console.warn('[Canvas2D] syncToStore error:', e);
      }
    });
  }, [configuration, updateElement]);

  // ─── Initialize Fabric once ──────────────────────────────────────────────
  useEffect(() => {
    if (!canvasElRef.current || fabricRef.current) return;

    // Measure real wrapper size; fall back to sensible defaults while measuring
    const wrapper = wrapperRef.current;
    const w = wrapper ? Math.max(wrapper.clientWidth  - 32, 200) : 500;
    const h = wrapper ? Math.max(wrapper.clientHeight - 32, 200) : 400;

    try {
      canvasElRef.current.width  = w;
      canvasElRef.current.height = h;

      const fc = new Canvas(canvasElRef.current, {
        width:                  w,
        height:                 h,
        backgroundColor:        '#ffffff',
        selection:              true,
        preserveObjectStacking: true,
      });

      fabricRef.current = fc;

      fc.on('object:added',      (e: any) => { if (e.target?.elementId) setSelectedElement(e.target.elementId); });
      fc.on('object:modified',   ()       => syncToStore());
      fc.on('selection:created', (e: any) => { if (e.selected?.[0]?.elementId) setSelectedElement(e.selected[0].elementId); });
      fc.on('selection:updated', (e: any) => { if (e.selected?.[0]?.elementId) setSelectedElement(e.selected[0].elementId); });
      fc.on('selection:cleared', ()       => setSelectedElement(null));

      setIsInitialized(true);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }

    return () => {
      fabricRef.current?.dispose();
      fabricRef.current = null;
    };
    // syncToStore intentionally excluded — we only want this once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setSelectedElement]);

  // ─── Resize canvas when the wrapper changes size ─────────────────────────
  useEffect(() => {
    if (!wrapperRef.current) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || !fabricRef.current) return;

      // Subtract the 16px padding on each side (32px total) so the white
      // canvas sits inside the dashed border with breathing room.
      const w = Math.max(Math.floor(entry.contentRect.width)  - 32, 100);
      const h = Math.max(Math.floor(entry.contentRect.height) - 32, 100);

      fabricRef.current.setWidth(w);
      fabricRef.current.setHeight(h);
      fabricRef.current.renderAll();
    });

    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, [isInitialized]);

  // ─── Re-render elements when configuration.elements changes ─────────────
  useEffect(() => {
    if (!fabricRef.current || !configuration) return;

    // Clear existing objects
    const toRemove: any[] = [];
    fabricRef.current.forEachObject((o) => toRemove.push(o));
    toRemove.forEach((o) => fabricRef.current?.remove(o));

    // Re-add each element
    configuration.elements.forEach((element) => {
      try {
        if (element.type === 'text') {
          const el = element as TextElement;
          const text = new FabricText(el.content, {
            left:       el.position.x,
            top:        el.position.y,
            fontSize:   el.style.fontSize,
            fontFamily: el.style.fontFamily,
            fontWeight: el.style.fontWeight,
            fill:       el.style.color,
            angle:      el.style.rotation,
          });
          (text as any).elementId = el.id;
          fabricRef.current?.add(text);

        } else if (element.type === 'image') {
          const el = element as ImageElement;
          const img = new Image();
          img.onload = () => {
            if (!fabricRef.current) return;
            const fi = new FabricImage(img, {
              left:    el.position.x,
              top:     el.position.y,
              width:   el.dimensions.width,
              height:  el.dimensions.height,
              angle:   el.rotation,
              opacity: el.opacity,
            });
            (fi as any).elementId = el.id;
            fabricRef.current.add(fi);
            fabricRef.current.renderAll();
          };
          img.onerror = (e) => console.error('[Canvas2D] image load failed', e);
          img.src = el.src;
        }
      } catch (e) {
        console.error('[Canvas2D] element render error', e);
      }
    });

    fabricRef.current.renderAll();
  }, [configuration?.elements]);

  // ─── Expose Fabric instance via forwarded ref ────────────────────────────
  useEffect(() => {
    if (ref && typeof ref === 'object') ref.current = fabricRef.current;
  }, [ref, isInitialized]);

  // ─── Toolbar actions ─────────────────────────────────────────────────────
  const handleAddText = () => {
    if (!fabricRef.current || !configuration) { setError('Canvas not ready'); return; }
    const el: TextElement = {
      id:         generateElementId('text'),
      type:       'text',
      content:    'Double-click to edit',
      position:   { x: 50, y: 50 },
      style:      { fontSize: 20, fontFamily: 'Arial', fontWeight: 'normal', color: '#000000', rotation: 0 },
      dimensions: { width: 200, height: 30 },
    };
    addElement(el);
  };

  const handleAddImage = (dataUrl: string) => {
    if (!fabricRef.current || !configuration) { setError('Canvas not ready'); return; }
    const el: ImageElement = {
      id:         generateElementId('image'),
      type:       'image',
      src:        dataUrl,
      position:   { x: 50, y: 50 },
      dimensions: { width: 150, height: 150 },
      rotation:   0,
      opacity:    1,
    };
    addElement(el);
  };

  const handleDeleteSelected = () => {
    if (!fabricRef.current) return;
    const active = fabricRef.current.getActiveObject();
    if (active) {
      const id = (active as any).elementId;
      if (id) removeElement(id);
      fabricRef.current.remove(active);
      fabricRef.current.renderAll();
    }
  };

  const handleClear = () => {
    fabricRef.current?.clear();
  };

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="canvas-2d-container">
      {error && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#991b1b', borderRadius: '4px', flexShrink: 0 }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Toolbar */}
      <div className="canvas-toolbar">
        <button onClick={handleAddText} disabled={disabled} className="toolbar-btn">
          + Text
        </button>
        <button
          onClick={() => document.getElementById('canvas2d-image-upload')?.click()}
          disabled={disabled}
          className="toolbar-btn"
        >
          + Image
        </button>
        <button onClick={handleDeleteSelected} disabled={disabled} className="toolbar-btn toolbar-btn-danger">
          Delete
        </button>
        <button onClick={handleClear} disabled={disabled} className="toolbar-btn toolbar-btn-danger">
          Clear All
        </button>

        <input
          id="canvas2d-image-upload"
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload  = (ev) => setTimeout(() => handleAddImage(ev.target?.result as string), 0);
            reader.onerror = () => setError('Failed to read file');
            reader.readAsDataURL(file);
          }}
        />
      </div>

      {/* Dashed safe-zone wrapper — canvas lives here */}
      <div className="canvas-wrapper" ref={wrapperRef}>
        <canvas ref={canvasElRef} className="fabric-canvas" />
      </div>

      {/* Footer info */}
      <div className="canvas-info">
        <small>
          {configuration?.elements.length ?? 0} element(s) •{' '}
          {ui.editor.selectedElementId ? 'Selected' : 'Click to select'}
        </small>
      </div>
    </div>
  );
});

export default Canvas2D;
