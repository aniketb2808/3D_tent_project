
import * as THREE from "three";

export function applyTentColors(
  scene: THREE.Group,
  colors: {
    innerFabric: string;
    outerFabric: string;
    legs: string;
    mechanism: string;
  }
) {
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;

    // Clone the material so shared materials
    // can be customized independently.
    if (!object.userData.originalMaterial) {
      object.userData.originalMaterial =
        object.material instanceof Array
          ? object.material.map((material) => material.clone())
          : object.material.clone();
    }

    if (object.name === "Mesh") {
      object.material = cloneAndColor(
        object.userData.originalMaterial,
        colors.innerFabric
      );
    }

    if (object.name === "Mesh_1") {
      object.material = cloneAndColor(
        object.userData.originalMaterial,
        colors.outerFabric
      );
    }

    if (object.name === "leg") {
      object.material = cloneAndColor(
        object.userData.originalMaterial,
        colors.legs
      );
    }

    if (object.name === "mechanism") {
      object.material = cloneAndColor(
        object.userData.originalMaterial,
        colors.mechanism
      );
    }
  });
}

function cloneAndColor(
  original: THREE.Material | THREE.Material[],
  color: string
): THREE.Material | THREE.Material[] {
  const update = (material: THREE.Material) => {
    const cloned = material.clone();

    if (cloned instanceof THREE.MeshStandardMaterial) {
      cloned.color.set(color);
    }

    return cloned;
  };

  return Array.isArray(original)
    ? original.map(update)
    : update(original);
}
