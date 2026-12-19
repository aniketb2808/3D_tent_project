/**
 * 3D Tent Viewer Component
 * Displays a tent model with auto-rotation animation.
 * Drag to rotate manually, scroll to zoom.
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

  // Initialize Three.js scene after first paint so the container has real dimensions
  useEffect(() => {
    // rAF ensures the browser has painted the container so clientWidth/Height are real
    const rafId = requestAnimationFrame(() => {
      if (!containerRef.current) return;

      try {
        const container = containerRef.current;
        const width = container.clientWidth || 500;
        const height = container.clientHeight || 400;

        // ── Scene ──────────────────────────────────────────────────────────
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x1e293b);
        sceneRef.current = scene;

        // ── Camera ─────────────────────────────────────────────────────────
        const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
        camera.position.set(0, 8, 24);
        camera.lookAt(0, 3, 0);
        cameraRef.current = camera;

        // ── Renderer ───────────────────────────────────────────────────────
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // ── Lighting ───────────────────────────────────────────────────────
        scene.add(new THREE.AmbientLight(0xffffff, 0.5));

        const sun = new THREE.DirectionalLight(0xffffff, 1.2);
        sun.position.set(8, 15, 10);
        sun.castShadow = true;
        sun.shadow.mapSize.width = 1024;
        sun.shadow.mapSize.height = 1024;
        scene.add(sun);

        const fill = new THREE.DirectionalLight(0x93c5fd, 0.4);
        fill.position.set(-10, 5, -8);
        scene.add(fill);

        // ── Tent model (body + roof + legs + mechanism + ground) ──────────
        const tentGroup = new THREE.Group();

        // Tent body → outerFabric (name must match applyTentColors: "Mesh_1")
        const bodyMesh = new THREE.Mesh(
          new THREE.BoxGeometry(10, 5, 8),
          new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4, metalness: 0.1 })
        );
        bodyMesh.name = 'Mesh_1';
        bodyMesh.position.y = 2.5;
        bodyMesh.castShadow = true;
        bodyMesh.receiveShadow = true;
        tentGroup.add(bodyMesh);

        // Roof → innerFabric (name: "Mesh")
        const roofMesh = new THREE.Mesh(
          new THREE.ConeGeometry(7.5, 4.5, 4),
          new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.5 })
        );
        roofMesh.name = 'Mesh';
        roofMesh.position.y = 7.25;
        roofMesh.rotation.y = Math.PI / 4;
        roofMesh.castShadow = true;
        tentGroup.add(roofMesh);

        // Corner legs → legs color (name: "leg")
        const legPositions = [
          [-4.5, 0, -3.5],
          [ 4.5, 0, -3.5],
          [-4.5, 0,  3.5],
          [ 4.5, 0,  3.5],
        ] as const;
        legPositions.forEach(([x, , z]) => {
          const legMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.18, 5, 8),
            new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.6, metalness: 0.4 })
          );
          legMesh.name = 'leg';
          legMesh.position.set(x, 2.5, z);
          legMesh.castShadow = true;
          tentGroup.add(legMesh);
        });

        // Central mechanism (crossbar) → mechanism color (name: "mechanism")
        const mechanismMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.12, 9.5, 8),
          new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.5, metalness: 0.5 })
        );
        mechanismMesh.name = 'mechanism';
        mechanismMesh.rotation.z = Math.PI / 2;
        mechanismMesh.position.set(0, 5, 0);
        mechanismMesh.castShadow = true;
        tentGroup.add(mechanismMesh);

        // Ground
        const groundMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(40, 40),
          new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 1 })
        );
        groundMesh.rotation.x = -Math.PI / 2;
        groundMesh.receiveShadow = true;
        tentGroup.add(groundMesh);

        scene.add(tentGroup);
        tentModelRef.current = tentGroup;

        // Apply stored colors
        if (configuration) {
          applyTentColors(tentGroup, configuration.colors);
        }

        if (debug) console.log('[TentViewer3D] Scene initialized', { width, height });

        // ── Event handlers ─────────────────────────────────────────────────
        const handleResize = () => {
          const w = container.clientWidth;
          const h = container.clientHeight;
          if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          }
        };

        const onMouseDown = (e: MouseEvent) => {
          controlsRef.current.isDragging = true;
          controlsRef.current.previousMousePosition = { x: e.clientX, y: e.clientY };
        };
        const onMouseMove = (e: MouseEvent) => {
          if (!controlsRef.current.isDragging) return;
          const dx = e.clientX - controlsRef.current.previousMousePosition.x;
          const dy = e.clientY - controlsRef.current.previousMousePosition.y;
          tentGroup.rotation.y += dx * 0.006;
          tentGroup.rotation.x += dy * 0.006;
          controlsRef.current.previousMousePosition = { x: e.clientX, y: e.clientY };
        };
        const onMouseUp = () => { controlsRef.current.isDragging = false; };
        const onWheel = (e: WheelEvent) => {
          e.preventDefault();
          camera.position.z += e.deltaY * 0.05;
          camera.position.z = Math.max(8, Math.min(60, camera.position.z));
        };

        window.addEventListener('resize', handleResize);
        renderer.domElement.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
        renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

        // ── Animation loop ─────────────────────────────────────────────────
        const animate = () => {
          animationIdRef.current = requestAnimationFrame(animate);
          // Auto-rotate when user is not dragging
          if (!controlsRef.current.isDragging && tentModelRef.current) {
            tentModelRef.current.rotation.y += 0.004;
          }
          renderer.render(scene, camera);
        };
        animate();

        // ── Cleanup returned to useEffect ──────────────────────────────────
        // Store cleanup fn on a ref so the useEffect return can call it
        cleanupRef.current = () => {
          window.removeEventListener('resize', handleResize);
          renderer.domElement.removeEventListener('mousedown', onMouseDown);
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
          renderer.domElement.removeEventListener('wheel', onWheel);
          if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);
          try { container.removeChild(renderer.domElement); } catch (_) {}
          renderer.dispose();
        };
      } catch (err) {
        console.error('[TentViewer3D] Init error:', err);
      }
    });

    return () => {
      cancelAnimationFrame(rafId);
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep a ref to the cleanup function so the useEffect return can call it
  const cleanupRef = useRef<(() => void) | null>(null);

  // Update colors when configuration changes
  useEffect(() => {
    if (!configuration || !tentModelRef.current) return;
    applyTentColors(tentModelRef.current, configuration.colors);
  }, [configuration?.colors]);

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
