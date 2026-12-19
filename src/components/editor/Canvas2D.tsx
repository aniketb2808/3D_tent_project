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

export const Canvas2D = forwardRef<any, Canvas2DProps>(function Canvas2D({ width = 800, height = 400, disabled = false }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<Canvas | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { configuration, addElement, updateElement, removeElement, setSelectedElement, ui } = useConfigStore();
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize Fabric.js canvas
  useEffect(() => {
    if (!canvasRef.current || isInitialized) return;

    try {
      console.log('Initializing Canvas2D with dimensions:', width, height);
      
      // Create Fabric canvas with explicit options
      const fabricCanvas = new Canvas(canvasRef.current, {
        width,
        height,
        backgroundColor: '#f0f0f0',
        selection: true,
        preserveObjectStacking: true,
        renderOnAddRemove: true,
        enableRetinaScaling: true,
      });

      // Ensure canvas is properly sized
      canvasRef.current.style.display = 'block';
      canvasRef.current.style.border = '1px solid #ddd';

      fabricCanvasRef.current = fabricCanvas;

      // Handle object added
      fabricCanvas.on('object:added', (e) => {
        const obj = e.target as any;
        if (obj?.elementId) {
          setSelectedElement(obj.elementId);
          console.log('Object added:', obj.elementId);
        }
      });

      // Handle object modification
      fabricCanvas.on('object:modified', () => {
        syncToStore();
      });

      // Handle object selection change
      fabricCanvas.on('selection:created', (e) => {
        const obj = e.selected?.[0] as any;
        if (obj?.elementId) {
          setSelectedElement(obj.elementId);
        }
      });

      fabricCanvas.on('selection:updated', (e) => {
        const obj = e.selected?.[0] as any;
        if (obj?.elementId) {
          setSelectedElement(obj.elementId);
        }
      });

      fabricCanvas.on('selection:cleared', () => {
        setSelectedElement(null);
      });

      console.log('Canvas2D initialized successfully');
      setIsInitialized(true);
      setError(null);
    } catch (error) {
      console.error('Failed to initialize canvas:', error);
      setError(String(error));
    }

    return () => {
      try {
        fabricCanvasRef.current?.dispose();
      } catch (e) {
        console.error('Error disposing canvas:', e);
      }
    };
  }, [isInitialized, setSelectedElement]);

  // Load configuration elements into canvas
  useEffect(() => {
    if (!fabricCanvasRef.current || !configuration) return;

    const canvas = fabricCanvasRef.current;

    // Clear canvas
    canvas.clear();

    // Add all elements from configuration
    configuration.elements.forEach((element) => {
      if (element.type === 'text') {
        addTextToCanvas(canvas, element as TextElement);
      } else if (element.type === 'image') {
        addImageToCanvas(canvas, element as ImageElement);
      }
    });

    canvas.renderAll();
  }, [configuration?.elements.length]);

  // Add text element to canvas
  const addTextToCanvas = (canvas: Canvas, element: TextElement) => {
    const text = new FabricText(element.content, {
      left: element.position.x,
      top: element.position.y,
      fontSize: element.style.fontSize,
      fontFamily: element.style.fontFamily,
      fontWeight: element.style.fontWeight,
      fill: element.style.color,
      angle: element.style.rotation,
    });

    // Store element ID for syncing
    (text as any).elementId = element.id;
    canvas.add(text);
  };

  // Add image element to canvas
  const addImageToCanvas = async (canvas: Canvas, element: ImageElement) => {
    try {
      const img = new Image();
      img.onload = () => {
        const fabricImg = new FabricImage(img, {
          left: element.position.x,
          top: element.position.y,
          width: element.dimensions.width,
          height: element.dimensions.height,
          angle: element.rotation,
          opacity: element.opacity,
        });

        (fabricImg as any).elementId = element.id;
        canvas.add(fabricImg);
        canvas.renderAll();
      };
      img.src = element.src;
    } catch (error) {
      console.error('Failed to load image:', error);
    }
  };

  // Sync canvas state back to store
  const syncToStore = () => {
    if (!fabricCanvasRef.current || !configuration) return;

    const canvas = fabricCanvasRef.current;
    const objects = canvas.getObjects();

    objects.forEach((obj: any) => {
      const elementId = obj.elementId;
      if (!elementId) return;

      if (obj.type === 'text' || obj.constructor.name === 'FabricText') {
        const updates: Partial<TextElement> = {
          content: obj.text,
          position: { x: obj.left || 0, y: obj.top || 0 },
          style: {
            fontSize: obj.fontSize || 20,
            fontFamily: obj.fontFamily || 'Arial',
            fontWeight: obj.fontWeight || 'normal',
            color: obj.fill || '#000000',
            rotation: obj.angle || 0,
          },
          dimensions: {
            width: obj.width || 0,
            height: obj.height || 0,
          },
        };
        updateElement(elementId, updates);
      } else if (obj.type === 'image' || obj.constructor.name === 'FabricImage') {
        const updates: Partial<ImageElement> = {
          position: { x: obj.left || 0, y: obj.top || 0 },
          dimensions: {
            width: obj.width || 0,
            height: obj.height || 0,
          },
          rotation: obj.angle || 0,
          opacity: obj.opacity || 1,
        };
        updateElement(elementId, updates);
      }
    });

    // Trigger 3D sync if available
    if ((window as any).onCanvas2DChange) {
      (window as any).onCanvas2DChange();
    }
  };

  // Add new text element
  const handleAddText = (text: string = 'Your text here') => {
    if (!fabricCanvasRef.current || !configuration) return;

    const elementId = generateElementId('text');
    const textElement: TextElement = {
      id: elementId,
      type: 'text',
      content: text,
      position: { x: 50, y: 50 },
      style: {
        fontSize: 24,
        fontFamily: 'Arial',
        fontWeight: 'normal',
        color: '#000000',
        rotation: 0,
      },
      dimensions: { width: 200, height: 50 },
    };

    addElement(textElement);
    addTextToCanvas(fabricCanvasRef.current, textElement);
    fabricCanvasRef.current.renderAll();
  };

  // Add new image element
  const handleAddImage = (imageDataUrl: string) => {
    if (!fabricCanvasRef.current || !configuration) return;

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
    addImageToCanvas(fabricCanvasRef.current, imageElement);
  };

  // Delete selected element
  const handleDeleteSelected = () => {
    if (!fabricCanvasRef.current) return;

    const canvas = fabricCanvasRef.current;
    const activeObject = canvas.getActiveObject();

    if (activeObject) {
      const elementId = (activeObject as any).elementId;
      if (elementId) {
        removeElement(elementId);
        canvas.remove(activeObject);
        canvas.renderAll();
      }
    }
  };

  // Expose fabricCanvas through ref if needed
  useEffect(() => {
    if (ref && typeof ref === 'object') {
      ref.current = fabricCanvasRef.current;
    }
  }, [ref]);

  // Clear all elements
  const handleClear = () => {
    if (!fabricCanvasRef.current) return;
    const canvas = fabricCanvasRef.current;
    canvas.clear();
    canvas.renderAll();
  };

  return (
    <div className="canvas-2d-container">
      {error && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#991b1b', borderRadius: '4px', marginBottom: '12px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}
      
      <div className="canvas-toolbar">
        <button
          onClick={() => handleAddText()}
          disabled={disabled}
          className="toolbar-btn"
          title="Add Text"
        >
          <span>+ Text</span>
        </button>
        <button
          onClick={() => document.getElementById('image-upload')?.click()}
          disabled={disabled}
          className="toolbar-btn"
          title="Add Image"
        >
          <span>+ Image</span>
        </button>
        <button
          onClick={handleDeleteSelected}
          disabled={disabled}
          className="toolbar-btn toolbar-btn-danger"
          title="Delete Selected"
        >
          <span>Delete</span>
        </button>
        <button
          onClick={handleClear}
          disabled={disabled}
          className="toolbar-btn toolbar-btn-danger"
          title="Clear All"
        >
          <span>Clear All</span>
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
                const imageDataUrl = event.target?.result as string;
                handleAddImage(imageDataUrl);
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
          width={width}
          height={height}
          style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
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
