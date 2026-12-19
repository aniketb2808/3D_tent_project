
import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Stage,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";

function TentModel() {
  const { scene } = useGLTF("/models/Tent_8_8.glb");

  // Clone the scene so we can customize materials later.
  const model = useMemo(() => {
    const cloned = scene.clone(true);

    cloned.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    return cloned;
  }, [scene]);

  return <primitive object={model} />;
}

export default function TentViewer() {
  return (
    <div className="tent-viewer">
      <Canvas
        camera={{
          position: [8, 6, 8],
          fov: 45,
        }}
        shadows
      >
        <color attach="background" args={["#f4f5f7"]} />

        <Suspense fallback={null}>
          <Stage
            environment="city"
            intensity={0.7}
            adjustCamera
          >
            <TentModel />
          </Stage>
        </Suspense>

        <OrbitControls
          makeDefault
          enablePan
          enableZoom
          minDistance={2}
          maxDistance={20}
        />
      </Canvas>
    </div>
  );
}

useGLTF.preload("/models/Tent_8_8.glb");
