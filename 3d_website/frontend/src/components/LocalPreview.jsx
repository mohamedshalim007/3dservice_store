 import React, { useEffect, useState } from "react";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader";
import * as THREE from "three";

function LocalPreview({ file, material = "PLA", color = "#ff6600", onCalculate }) {
  const [geometry, setGeometry] = useState(null);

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
      cross.crossVectors(v1.clone().sub(v0), v2.clone().sub(v0));
      volume += v0.dot(cross) / 6.0;
    }

    return Math.abs(volume); // mm^3
  };

  useEffect(() => {
    if (!file) return;

    const loader = new STLLoader();
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const geom = loader.parse(e.target.result);

        let bufferGeometry = geom;
        if (!geom.isBufferGeometry && geom.toBufferGeometry) {
          bufferGeometry = geom.toBufferGeometry();
        }

        setGeometry(bufferGeometry);

        const volume_mm3 = computeMeshVolume(bufferGeometry);
        const volume_cm3 = volume_mm3 / 1000;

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
        const density = densities[material] || 1.24;

        const weight = volume_cm3 * density; // grams

        if (onCalculate) {
          onCalculate({ volume: volume_cm3, weight });
        }
      } catch (err) {
        console.error("Failed to parse STL or calculate volume:", err);
      }
    };

    reader.readAsArrayBuffer(file);

    return () => {
      if (geometry) geometry.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, material]);

  if (!geometry) return null;

  return (
    <mesh geometry={geometry} scale={0.02}>
      <meshStandardMaterial color={color} metalness={0.3} roughness={0.6} />
    </mesh>
  );
}

export default LocalPreview;
