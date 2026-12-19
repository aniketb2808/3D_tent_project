/**
 * 3D Tent Viewer Component
 * Displays tent model with real-time color updates
 */

import { useEffect, useRef } from 'react';
import { useConfigStore } from '../../store/configStore';
import { applyTentColors } from '../../utils/modelMaterials';
import * as THREE from 'three';
import './TentViewer3D.css';

interface TentViewer3DProps {
  fabricCanvasRef?: React.RefObject<any>;
  syncEnabled?: boolean;
  resolution?: 'low' | 'medium' | 'high';
  debug?: boolean;
}

export function TentViewer3D({
  fabricCanvasRef,
  syncEnabled = true,
  resolution = 'high',
  debug = false,
}: TentViewer3DProps) {
  const { configuration } = useConfigStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const tentModelRef = useRef<THREE.Group | null>(null);
  const animationIdRef = useRef<number | null>(null);
  const controlsRef = useRef({
    isDragging: false,
    previousMousePosition: { x: 0, y: 0 },
  });

  // Initialize Three.js scene
  useEffect(() => {
    if (!containerRef.current) return;

    try {
      // Create scene
      sceneRef.current = new THREE.Scene();
      sceneRef.current.background = new THREE.Color(0xf0f0f0);

      // Create camera
      const width = containerRef.current.clientWidth || 500;
      const height = containerRef.current.clientHeight || 400;
      
      cameraRef.current = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
      cameraRef.current.position.set(0, 5, 20);
      cameraRef.current.lookAt(0, 0, 0);

      // Create renderer
      rendererRef.current = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
      });
      rendererRef.current.setSize(width, height);
      rendererRef.current.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      rendererRef.current.shadowMap.enabled = true;
      containerRef.current.appendChild(rendererRef.current.domElement);

      // Add lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
      sceneRef.current.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(5, 10, 10);
      directionalLight.castShadow = true;
      sceneRef.current.add(directionalLight);

      // Add helper light
      const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
      fillLight.position.set(-5, 5, -10);
      sceneRef.current.add(fillLight);

      // Create placeholder tent (box)
      const geometry = new THREE.BoxGeometry(10, 8, 10);
      const material = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 });
      const tentBox = new THREE.Mesh(geometry, material);
      tentBox.castShadow = true;
      tentBox.receiveShadow = true;

      sceneRef.current.add(tentBox);
      
      tentModelRef.current = new THREE.Group();
      tentModelRef.current.add(tentBox);

      // Apply initial colors if available
      if (configuration) {
        applyTentColors(tentModelRef.current, configuration.colors);
      }

      if (debug) {
        console.log('3D Tent viewer initialized');
      }

      // Handle window resize
      const handleResize = () => {
        if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;

        const newWidth = containerRef.current.clientWidth;
        const newHeight = containerRef.current.clientHeight;

        if (newWidth > 0 && newHeight > 0) {
          cameraRef.current.aspect = newWidth / newHeight;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(newWidth, newHeight);
        }
      };

      // Handle mouse interactions
      const handleMouseDown = (e: MouseEvent) => {
        controlsRef.current.isDragging = true;
        controlsRef.current.previousMousePosition = { x: e.clientX, y: e.clientY };
      };

      const handleMouseMove = (e: MouseEvent) => {
        if (controlsRef.current.isDragging && tentModelRef.current) {
          const deltaX = e.clientX - controlsRef.current.previousMousePosition.x;
          const deltaY = e.clientY - controlsRef.current.previousMousePosition.y;

          tentModelRef.current.rotation.y += deltaX * 0.005;
          tentModelRef.current.rotation.x += deltaY * 0.005;

          controlsRef.current.previousMousePosition = { x: e.clientX, y: e.clientY };
        }
      };

      const handleMouseUp = () => {
        controlsRef.current.isDragging = false;
      };

      const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
        if (cameraRef.current) {
          const zoomSpeed = 0.1;
          cameraRef.current.position.z += e.deltaY * zoomSpeed;
          cameraRef.current.position.z = Math.max(5, Math.min(100, cameraRef.current.position.z));
        }
      };

      // Animation loop
      const animate = () => {
        animationIdRef.current = requestAnimationFrame(animate);

        // Auto-rotate when not dragging
        if (!controlsRef.current.isDragging && tentModelRef.current) {
          tentModelRef.current.rotation.y += 0.002;
        }

        if (rendererRef.current && sceneRef.current && cameraRef.current) {
          rendererRef.current.render(sceneRef.current, cameraRef.current);
        }
      };

      // Add event listeners
      window.addEventListener('resize', handleResize);
      if (rendererRef.current) {
        rendererRef.current.domElement.addEventListener('mousedown', handleMouseDown);
        rendererRef.current.domElement.addEventListener('mousemove', handleMouseMove);
        rendererRef.current.domElement.addEventListener('mouseup', handleMouseUp);
        rendererRef.current.domElement.addEventListener('wheel', handleWheel, { passive: false });
      }

      animate();

      // Cleanup
      return () => {
        window.removeEventListener('resize', handleResize);
        if (rendererRef.current) {
          rendererRef.current.domElement.removeEventListener('mousedown', handleMouseDown);
          rendererRef.current.domElement.removeEventListener('mousemove', handleMouseMove);
          rendererRef.current.domElement.removeEventListener('mouseup', handleMouseUp);
          rendererRef.current.domElement.removeEventListener('wheel', handleWheel);
        }
        if (animationIdRef.current) {
          cancelAnimationFrame(animationIdRef.current);
        }
        if (rendererRef.current && containerRef.current) {
          try {
            containerRef.current.removeChild(rendererRef.current.domElement);
          } catch (e) {
            // Already removed
          }
          rendererRef.current.dispose();
        }
      };
    } catch (error) {
      console.error('Error initializing 3D viewer:', error);
    }
  }, [debug]);

  // Update colors when configuration changes
  useEffect(() => {
    if (!configuration || !tentModelRef.current) return;

    applyTentColors(tentModelRef.current, configuration.colors);

    if (debug) {
      console.log('3D colors updated:', configuration.colors);
    }
  }, [configuration?.colors, debug]);

  return (
    <div className="tent-viewer-3d">
      <div ref={containerRef} className="tent-viewer-3d-canvas" />
      <div className="tent-viewer-3d-info">
        <small>🖱️ Drag to rotate • 🔄 Scroll to zoom</small>
      </div>
    </div>
  );
}

export default TentViewer3D;
