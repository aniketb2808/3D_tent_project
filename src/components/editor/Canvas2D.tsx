/**
 * 2D Canvas Editor Component
 * Uses Fabric.js to provide interactive canvas editing
 * Syncs all changes with Zustand store
 */

import { useEffect, useRef, useState, forwardRef } from 'react';
import { Canvas, FabricImage, FabricText } from 'fabric';
import { useConfigStore } from '../../store/configStore';
import { generateElementId } from '../../utils/configurationUtils';
import type { TextElement, ImageElement } from '../../types';
import './Canvas2D.css';

interface Canvas2DProps {
  width?: number;
  height?: number;
  disabled?: boolean;
}

export const Canvas2D = forwardRef<any, Canvas2DProps>(function Canvas2D({ width = 500, height = 400, disabled = false }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<Canvas | null>(null);
  
  const { configuration, addElement, updateElement, removeElement, setSelectedElement, ui } = useConfigStore();
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize Fabric.js canvas - only once
  useEffect(() => {
    if (!canvasRef.current) {
      console.log('Canvas ref not ready');
      return;
    }

    if (fabricCanvasRef.current) {
      console.log('Canvas already initialized');
      return;
    }

    try {
      console.log('Initializing Fabric canvas with dimensions:', width, 'x', height);
      
      // Ensure canvas element has proper size
      canvasRef.current.width = width;
      canvasRef.current.height = height;

      // Create Fabric canvas
      const fabricCanvas = new Canvas(canvasRef.current, {
        width: width,
        height: height,
        backgroundColor: '#f0f0f0',
        selection: true,
        preserveObjectStacking: true,
      });

      fabricCanvasRef.current = fabricCanvas;

      // Setup event handlers
      fabricCanvas.on('object:added', (e: any) => {
        const obj = e.target as any;
        if (obj?.elementId) {
          setSelectedElement(obj.elementId);
        }
      });

      fabricCanvas.on('object:modified', () => {
        syncToStore();
      });

      fabricCanvas.on('selection:created', (e: any) => {
        const obj = e.selected?.[0] as any;
        if (obj?.elementId) {
          setSelectedElement(obj.elementId);
        }
      });

      fabricCanvas.on('selection:updated', (e: any) => {
        const obj = e.selected?.[0] as any;
        if (obj?.elementId) {
          setSelectedElement(obj.elementId);
        }
      });

      fabricCanvas.on('selection:cleared', () => {
        setSelectedElement(null);
      });

      setIsInitialized(true);
      setError(null);
      console.log('Canvas initialized successfully');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error('Canvas init error:', errorMsg);
      setError(errorMsg);
    }
  }, [setSelectedElement]);

  // Render elements from configuration
  useEffect(() => {
    if (!fabricCanvasRef.current) {
      console.log('[Canvas2D] Fabric canvas not ready');
      return;
    }

    if (!configuration) {
      console.log('[Canvas2D] Configuration not available');
      return;
    }

    try {
      console.log('[Canvas2D] Starting render with', configuration.elements.length, 'elements');
      
      // Clear existing objects (keep background)
      const objectsToRemove: any[] = [];
      fabricCanvasRef.current.forEachObject((obj: any) => {
        objectsToRemove.push(obj);
      });
      objectsToRemove.forEach(obj => fabricCanvasRef.current?.remove(obj));
      console.log('[Canvas2D] Cleared', objectsToRemove.length, 'existing objects');

      // Add elements - proper error handling
      configuration.elements.forEach((element, idx) => {
        try {
          if (element.type === 'text') {
            const textEl = element as TextElement;
            const text = new FabricText(textEl.content, {
              left: textEl.position.x,
              top: textEl.position.y,
              fontSize: textEl.style.fontSize,
              fontFamily: textEl.style.fontFamily,
              fontWeight: textEl.style.fontWeight,
              fill: textEl.style.color,
              angle: textEl.style.rotation,
            });
            (text as any).elementId = textEl.id;
            fabricCanvasRef.current?.add(text);
            fabricCanvasRef.current?.renderAll();
            console.log(`[Canvas2D] Text element ${idx} rendered`);
          } else if (element.type === 'image') {
            const imgEl = element as ImageElement;
            console.log(`[Canvas2D] Loading image ${idx}: src length=${imgEl.src.length}`);
            
            const img = new Image();
            
            img.onload = () => {
              try {
                if (!fabricCanvasRef.current) {
                  console.warn('[Canvas2D] Canvas destroyed while image loading');
                  return;
                }
                const fabricImg = new FabricImage(img, {
                  left: imgEl.position.x,
                  top: imgEl.position.y,
                  width: imgEl.dimensions.width,
                  height: imgEl.dimensions.height,
                  angle: imgEl.rotation,
                  opacity: imgEl.opacity,
                });
                (fabricImg as any).elementId = imgEl.id;
                fabricCanvasRef.current.add(fabricImg);
                fabricCanvasRef.current.renderAll();
                console.log(`[Canvas2D] Image ${idx} loaded and rendered`);
              } catch (e) {
                console.error('[Canvas2D] Error adding FabricImage:', e);
              }
            };
            
            img.onerror = (err) => {
              console.error('[Canvas2D] Image load failed:', err);
            };
            
            img.crossOrigin = 'anonymous';
            img.src = imgEl.src;
          }
        } catch (e) {
          console.error(`[Canvas2D] Error processing element ${idx}:`, e);
        }
      });

      // Render all after adding elements
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.renderAll();
        console.log('[Canvas2D] Final render complete');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error('[Canvas2D] Render error:', errorMsg);
      setError(errorMsg);
    }
  }, [configuration?.elements]);

  // Sync canvas to store when modified
  const syncToStore = () => {
    try {
      if (!fabricCanvasRef.current || !configuration) return;

      fabricCanvasRef.current.forEachObject((obj: any) => {
        const elementId = obj.elementId;
        if (!elementId) return;

        try {
          if (obj.type === 'text' || obj.constructor.name === 'FabricText') {
            updateElement(elementId, {
              position: { x: obj.left || 0, y: obj.top || 0 },
              style: {
                fontSize: obj.fontSize || 20,
                fontFamily: obj.fontFamily || 'Arial',
                fontWeight: obj.fontWeight || 'normal',
                color: obj.fill || '#000000',
                rotation: obj.angle || 0,
              },
            } as any);
          } else if (obj.type === 'image' || obj.constructor.name === 'FabricImage') {
            updateElement(elementId, {
              position: { x: obj.left || 0, y: obj.top || 0 },
              dimensions: {
                width: obj.width || 0,
                height: obj.height || 0,
              },
              rotation: obj.angle || 0,
              opacity: obj.opacity || 1,
            } as any);
          }
        } catch (e) {
          console.warn('Error syncing object:', e);
        }
      });
    } catch (err) {
      console.error('Sync error:', err);
    }
  };

  // Add text
  const handleAddText = () => {
    try {
      if (!fabricCanvasRef.current || !configuration) {
        setError('Canvas not ready');
        return;
      }

      const elementId = generateElementId('text');
      const textElement: TextElement = {
        id: elementId,
        type: 'text',
        content: 'Double-click to edit',
        position: { x: 50, y: 50 },
        style: {
          fontSize: 20,
          fontFamily: 'Arial',
          fontWeight: 'normal',
          color: '#000000',
          rotation: 0,
        },
        dimensions: { width: 200, height: 30 },
      };

      addElement(textElement);
      console.log('Text element added to store');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error('Error adding text:', errorMsg);
      setError(errorMsg);
    }
  };

  // Add image
  const handleAddImage = (imageDataUrl: string) => {
    try {
      if (!fabricCanvasRef.current || !configuration) {
        setError('Canvas not ready');
        return;
      }

      const elementId = generateElementId('image');
      const imageElement: ImageElement = {
        id: elementId,
        type: 'image',
        src: imageDataUrl,
        position: { x: 50, y: 50 },
        dimensions: { width: 150, height: 150 },
        rotation: 0,
        opacity: 1,
      };

      addElement(imageElement);
      console.log('Image element added to store');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.error('Error adding image:', errorMsg);
      setError(errorMsg);
    }
  };

  // Delete selected
  const handleDeleteSelected = () => {
    try {
      if (!fabricCanvasRef.current) return;

      const activeObject = fabricCanvasRef.current.getActiveObject();
      if (activeObject) {
        const elementId = (activeObject as any).elementId;
        if (elementId) {
          removeElement(elementId);
          fabricCanvasRef.current.remove(activeObject);
          fabricCanvasRef.current.renderAll();
        }
      }
    } catch (err) {
      console.error('Error deleting:', err);
    }
  };

  // Clear all
  const handleClear = () => {
    try {
      if (!fabricCanvasRef.current) return;
      fabricCanvasRef.current.clear();
    } catch (err) {
      console.error('Error clearing:', err);
    }
  };

  // Expose ref
  useEffect(() => {
    if (ref && typeof ref === 'object') {
      ref.current = fabricCanvasRef.current;
    }
  }, [ref, isInitialized]);

  return (
    <div className="canvas-2d-container">
      {error && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#991b1b', borderRadius: '4px', marginBottom: '12px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}
      
      <div className="canvas-toolbar">
        <button onClick={handleAddText} disabled={disabled} className="toolbar-btn">
          + Text
        </button>
        <button onClick={() => document.getElementById('image-upload')?.click()} disabled={disabled} className="toolbar-btn">
          + Image
        </button>
        <button onClick={handleDeleteSelected} disabled={disabled} className="toolbar-btn toolbar-btn-danger">
          Delete
        </button>
        <button onClick={handleClear} disabled={disabled} className="toolbar-btn toolbar-btn-danger">
          Clear All
        </button>

        <input
          id="image-upload"
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = (event) => {
                const dataUrl = event.target?.result as string;
                // Defer to next macrotask to ensure browser has settled after file dialog
                setTimeout(() => {
                  handleAddImage(dataUrl);
                }, 0);
              };
              reader.onerror = () => {
                console.error('FileReader error:', reader.error);
                setError('Failed to read file');
              };
              reader.readAsDataURL(file);
            }
          }}
        />
      </div>

      <div className="canvas-wrapper">
        <canvas
          ref={canvasRef}
          className="fabric-canvas"
          style={{ display: 'block', border: '1px solid #ddd' }}
        />
      </div>

      <div className="canvas-info">
        <small>
          {configuration?.elements.length || 0} element(s) •{' '}
          {ui.editor.selectedElementId ? 'Selected' : 'Click to select'}
        </small>
      </div>
    </div>
  );
});

export default Canvas2D;
