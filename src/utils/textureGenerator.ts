/**
 * Texture Generator Utility
 * Converts 2D canvas to WebGL textures for 3D application
 */

import * as THREE from 'three';

export interface TextureGeneratorOptions {
  canvasWidth?: number;
  canvasHeight?: number;
  debug?: boolean;
}

/**
 * Generate texture from canvas element or data URL
 * Returns a THREE.Texture that can be applied to 3D models
 */
export function generateTextureFromCanvas(
  canvas: HTMLCanvasElement | string,
  options: TextureGeneratorOptions = {}
): THREE.Texture {
  const { canvasWidth = 2048, canvasHeight = 1024, debug = false } = options;

  let canvasElement: HTMLCanvasElement;

  // If input is a data URL, convert to canvas
  if (typeof canvas === 'string') {
    canvasElement = dataUrlToCanvas(canvas, canvasWidth, canvasHeight);
  } else {
    canvasElement = canvas;
  }

  // Create THREE texture from canvas
  const texture = new THREE.CanvasTexture(canvasElement);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipMapLinearFilter;
  texture.anisotropy = 16;
  (texture as any).colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;

  if (debug) {
    console.log('Texture generated:', {
      width: canvasElement.width,
      height: canvasElement.height,
      texture: texture,
    });
  }

  return texture;
}

/**
 * Convert data URL to canvas
 */
function dataUrlToCanvas(
  dataUrl: string,
  width: number,
  height: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  // Create image from data URL
  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, width, height);
  };
  img.src = dataUrl;

  return canvas;
}

/**
 * Scale canvas to specific dimensions
 * Useful for fitting to texture sizes
 */
export function scaleCanvas(
  canvas: HTMLCanvasElement,
  targetWidth: number,
  targetHeight: number
): HTMLCanvasElement {
  const scaledCanvas = document.createElement('canvas');
  scaledCanvas.width = targetWidth;
  scaledCanvas.height = targetHeight;

  const ctx = scaledCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  ctx.drawImage(canvas, 0, 0, targetWidth, targetHeight);
  return scaledCanvas;
}

/**
 * Capture canvas as data URL for storage/transmission
 */
export function canvasToDataUrl(
  canvas: HTMLCanvasElement,
  format: 'image/png' | 'image/jpeg' = 'image/png',
  quality: number = 0.95
): string {
  return canvas.toDataURL(format, quality);
}

/**
 * Create a preview texture (smaller resolution)
 * Useful for quick previews without full resolution
 */
export function generatePreviewTexture(
  canvas: HTMLCanvasElement | string,
  options: TextureGeneratorOptions = {}
): THREE.Texture {
  const previewCanvas = typeof canvas === 'string'
    ? dataUrlToCanvas(canvas, 512, 256)
    : scaleCanvas(canvas as HTMLCanvasElement, 512, 256);

  return generateTextureFromCanvas(previewCanvas, options);
}

/**
 * Apply texture to 3D mesh with UV mapping
 */
export function applyTextureToMesh(
  mesh: THREE.Mesh,
  texture: THREE.Texture,
  options: { repeat?: { x: number; y: number } } = {}
): void {
  const { repeat = { x: 1, y: 1 } } = options;

  // Apply texture
  if (mesh.material instanceof THREE.Material) {
    const material = mesh.material as THREE.MeshStandardMaterial;
    material.map = texture;
    material.needsUpdate = true;

    // Apply UV repeat/offset
    if (texture) {
      texture.repeat.set(repeat.x, repeat.y);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
    }
  }
}

/**
 * Remove texture from mesh
 */
export function removeTextureFromMesh(mesh: THREE.Mesh): void {
  if (mesh.material instanceof THREE.Material) {
    const material = mesh.material as THREE.MeshStandardMaterial;
    material.map = null;
    material.needsUpdate = true;
  }
}

/**
 * Get canvas as 3D texture ready for application
 * This is the main entry point for 2D → 3D conversion
 */
export function getCanvasAsTexture(
  fabricCanvas: any, // Fabric.js canvas object
  resolution: 'low' | 'medium' | 'high' = 'high'
): { texture: THREE.Texture; dataUrl: string } {
  // Get data URL from Fabric canvas
  const dataUrl = fabricCanvas.toDataURL({
    format: 'png',
    quality: 1,
  });

  // Determine resolution
  const resolutions = {
    low: { width: 512, height: 256 },
    medium: { width: 1024, height: 512 },
    high: { width: 2048, height: 1024 },
  };

  const { width, height } = resolutions[resolution];

  // Generate texture
  const texture = generateTextureFromCanvas(dataUrl, {
    canvasWidth: width,
    canvasHeight: height,
    debug: false,
  });

  return { texture, dataUrl };
}

/**
 * Update existing texture from new canvas
 * Useful for real-time synchronization
 */
export function updateTextureFromCanvas(
  existingTexture: THREE.Texture,
  canvas: HTMLCanvasElement | string
): THREE.Texture {
  let canvasElement: HTMLCanvasElement;

  if (typeof canvas === 'string') {
    canvasElement = dataUrlToCanvas(canvas, 2048, 1024);
  } else {
    canvasElement = canvas;
  }

  // Update texture source
  existingTexture.source.data = canvasElement;
  existingTexture.needsUpdate = true;

  return existingTexture;
}

/**
 * Create texture from color
 * For simple colored tent parts
 */
export function createColorTexture(
  color: string,
  width: number = 128,
  height: number = 128
): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, width, height);

  return new THREE.CanvasTexture(canvas);
}
