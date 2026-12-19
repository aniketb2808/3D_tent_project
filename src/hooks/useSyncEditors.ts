import { useEffect, useRef } from 'react';
import { useConfigStore } from '../store/configStore';
import { getCanvasAsTexture, applyTextureToMesh } from '../utils/textureGenerator';
import * as THREE from 'three';

export interface SyncOptions {
  enabled?: boolean;
  resolution?: 'low' | 'medium' | 'high';
  debounceMs?: number;
  debug?: boolean;
}

/**
 * Hook to synchronize 2D canvas changes with 3D model
 * Applies canvas as texture to tent and updates colors
 */
export function useSyncEditors(
  fabricCanvasRef: React.RefObject<any>,
  tentSceneRef: React.RefObject<THREE.Group>,
  options: SyncOptions = {}
) {
  const {
    enabled = true,
    resolution = 'high',
    debounceMs = 500,
    debug = false,
  } = options;

  const { configuration } = useConfigStore();
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTextureRef = useRef<THREE.Texture | null>(null);

  // Sync canvas texture to 3D model
  const syncCanvasToTexture = () => {
    if (!enabled || !fabricCanvasRef.current || !tentSceneRef.current) {
      return;
    }

    try {
      // Get canvas as texture
      const { texture, dataUrl } = getCanvasAsTexture(
        fabricCanvasRef.current,
        resolution
      );

      if (debug) {
        console.log('Syncing canvas to texture:', {
          resolution,
          dataUrl: dataUrl.substring(0, 50) + '...',
        });
      }

      // Apply texture to tent parts
      applyTextureToTentModel(tentSceneRef.current, texture);
      lastTextureRef.current = texture;
    } catch (error) {
      console.error('Error syncing canvas to texture:', error);
    }
  };

  // Apply texture to tent model parts
  const applyTextureToTentModel = (scene: THREE.Group, texture: THREE.Texture) => {
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      // Apply texture to outer fabric
      if (object.name === 'Mesh_1') {
        applyTextureToMesh(object, texture, { repeat: { x: 1, y: 1 } });
      }
    });
  };

  // Sync colors from configuration to 3D model
  const syncColorsTo3D = () => {
    if (!enabled || !tentSceneRef.current || !configuration) {
      return;
    }

    try {
      if (debug) {
        console.log('Syncing colors to 3D:', configuration.colors);
      }

      applyColorsToTentModel(tentSceneRef.current, configuration.colors);
    } catch (error) {
      console.error('Error syncing colors to 3D:', error);
    }
  };

  // Apply colors to tent 3D model
  const applyColorsToTentModel = (
    scene: THREE.Group,
    colors: {
      innerFabric: string;
      outerFabric: string;
      legs: string;
      mechanism: string;
    }
  ) => {
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      // Clone material if needed
      if (!object.userData.originalMaterial) {
        object.userData.originalMaterial =
          object.material instanceof Array
            ? object.material.map((m: THREE.Material) => m.clone())
            : (object.material as THREE.Material).clone();
      }

      const updateMaterial = (material: THREE.Material) => {
        const cloned = material.clone();
        if (cloned instanceof THREE.MeshStandardMaterial) {
          if (object.name === 'Mesh') {
            cloned.color.set(colors.innerFabric);
          } else if (object.name === 'Mesh_1') {
            cloned.color.set(colors.outerFabric);
          } else if (object.name === 'leg') {
            cloned.color.set(colors.legs);
          } else if (object.name === 'mechanism') {
            cloned.color.set(colors.mechanism);
          }
        }
        return cloned;
      };

      object.material = Array.isArray(object.userData.originalMaterial)
        ? (object.userData.originalMaterial as THREE.Material[]).map(updateMaterial)
        : updateMaterial(object.userData.originalMaterial as THREE.Material);
    });
  };

  // Watch for canvas changes and sync
  const handleCanvasChange = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      syncCanvasToTexture();
    }, debounceMs);
  };

  // Watch for color changes and sync
  useEffect(() => {
    if (!enabled) return;
    syncColorsTo3D();
  }, [configuration?.colors, enabled]);

  // Initial sync
  useEffect(() => {
    if (!enabled) return;
    syncCanvasToTexture();
    syncColorsTo3D();
  }, [enabled]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return {
    syncCanvasToTexture,
    syncColorsTo3D,
    handleCanvasChange,
    lastTexture: lastTextureRef.current,
  };
}

/**
 * Hook for 3D camera controls
 * Enables interactive rotation and zoom
 */
export function useThreeCameraControls(
  cameraRef: React.RefObject<THREE.PerspectiveCamera>,
  canvasRef: React.RefObject<HTMLCanvasElement>
) {
  const isRotatingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });

  const onMouseDown = (event: MouseEvent) => {
    if (event.button === 0) {
      // Left mouse button
      isRotatingRef.current = true;
      previousMousePositionRef.current = { x: event.clientX, y: event.clientY };
    }
  };

  const onMouseMove = (event: MouseEvent) => {
    if (!isRotatingRef.current || !cameraRef.current) return;

    const deltaX = event.clientX - previousMousePositionRef.current.x;
    const deltaY = event.clientY - previousMousePositionRef.current.y;

    // Update camera rotation (simplified)
    if (cameraRef.current) {
      cameraRef.current.rotation.order = 'YXZ';
      cameraRef.current.rotation.y -= (deltaX * Math.PI) / 180 / 2;
      cameraRef.current.rotation.x -= (deltaY * Math.PI) / 180 / 2;
    }

    previousMousePositionRef.current = { x: event.clientX, y: event.clientY };
  };

  const onMouseUp = () => {
    isRotatingRef.current = false;
  };

  const onWheel = (event: WheelEvent) => {
    if (!cameraRef.current) return;

    event.preventDefault();
    const zoomSpeed = 10;
    const direction = event.deltaY > 0 ? 1 : -1;
    cameraRef.current.position.z += direction * zoomSpeed;

    // Clamp zoom
    cameraRef.current.position.z = Math.max(10, Math.min(100, cameraRef.current.position.z));
  };

  useEffect(() => {
    if (!canvasRef.current) return;

    canvasRef.current.addEventListener('mousedown', onMouseDown);
    canvasRef.current.addEventListener('mousemove', onMouseMove);
    canvasRef.current.addEventListener('mouseup', onMouseUp);
    canvasRef.current.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      if (canvasRef.current) {
        canvasRef.current.removeEventListener('mousedown', onMouseDown);
        canvasRef.current.removeEventListener('mousemove', onMouseMove);
        canvasRef.current.removeEventListener('mouseup', onMouseUp);
        canvasRef.current.removeEventListener('wheel', onWheel);
      }
    };
  }, []);

  return { isRotating: isRotatingRef.current };
}
