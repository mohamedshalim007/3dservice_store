 import React, { useEffect } from "react";
import { useLoader } from "@react-three/fiber";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader";
import * as THREE from "three";

/**
 * ModelPreview now computes volume & weight for remote fileUrl STLs
 * and calls onCalculate({ volume: cm3, weight: grams }) if provided.
 */
function ModelPreview({ fileUrl, color = "#ff6600", material = "PLA", onCalculate }) {
  const geometry = useLoader(STLLoader, fileUrl);

  useEffect(() => {
    if (!geometry) return;

    // compute triangle mesh volume (mm^3)
    const computeMeshVolume = (geom) => {
      if (!geom || !geom.attributes || !geom.attributes.position) return 0;
      const p = geom.attributes.position.array;
      let volume = 0;
      const v0 = new THREE.Vector3();
      const v1 = new THREE.Vector3();
      const v2 = new THREE.Vector3();
      const cross = new THREE.Vector3();

      for (let i = 0; i < p.length; i += 9) {
        v0.set(p[i], p[i + 1], p[i + 2]);
        v1.set(p[i + 3], p[i + 4], p[i + 5]);
        v2.set(p[i + 6], p[i + 7], p[i + 8]);
        // cross of (v1 - v0) x (v2 - v0)
        cross.crossVectors(v1.clone().sub(v0), v2.clone().sub(v0));
        volume += v0.dot(cross) / 6.0;
      }
      return Math.abs(volume); // mm^3
    };

    try {
      const volume_mm3 = computeMeshVolume(geometry);
      const volume_cm3 = volume_mm3 / 1000.0; // 1000 mm^3 == 1 cm^3

      const densities = {
        PLA: 1.24,
        ABS: 1.05,
        PETG: 1.27,
        TPU: 1.21,
        ASA: 1.04,
        "PLA Glass": 1.2,
        Engineering: 1.3,
        ePLA: 1.22,
      };
      const density = densities[material] || densities.PLA;

      const weight = volume_cm3 * density; // grams

      if (typeof onCalculate === "function") {
        onCalculate({ volume: volume_cm3, weight });
      }
    } catch (err) {
      console.error("ModelPreview volume calc failed:", err);
    }

    return () => {
      if (geometry) geometry.dispose && geometry.dispose();
    };
  }, [geometry, material, onCalculate]);

  if (!geometry) return null;

  return (
    <mesh geometry={geometry} scale={0.02}>
      <meshStandardMaterial color={color} metalness={0.3} roughness={0.6} />
    </mesh>
  );
}

export default ModelPreview;
