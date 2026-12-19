
import * as THREE from "three";

export function inspectModel(scene: THREE.Group) {
  console.log("===== MODEL INSPECTION =====");

  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      console.log("--------------------------------");
      console.log("Mesh Name:", object.name);
      console.log("Material Name:", object.material instanceof Array
        ? object.material.map((m) => m.name)
        : object.material.name
      );

      console.log("Material Color:", object.material instanceof Array
        ? object.material.map((m) => m.color?.getHexString())
        : object.material.color?.getHexString()
      );

      console.log("Position:", object.position.toArray());
      console.log("Scale:", object.scale.toArray());
      console.log("Geometry:", object.geometry.type);
    }
  });
}
