
import { useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import { applyTentColors } from "../../utils/modelMaterials";

export default function TentModel() {
  const { scene } = useGLTF("/models/Tent_8_8.glb");

  useEffect(() => {
    applyTentColors(scene, {
      innerFabric: "#ffffff",
      outerFabric: "#2563eb",
      legs: "#222222",
      mechanism: "#888888",
    });
  }, [scene]);

  return <primitive object={scene} />;
}
