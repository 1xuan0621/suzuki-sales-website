import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Three.js needs a consistent index layout for a batch. Keep shared vertices
// on curved panels and give only the unindexed pieces in a mixed batch an index.
export function mergeParts(pieces: THREE.BufferGeometry[]) {
  if (pieces.some(piece => piece.index)) {
    for (const piece of pieces) {
      if (piece.index) continue;
      const count = piece.getAttribute("position").count;
      const indices = count > 65535 ? new Uint32Array(count) : new Uint16Array(count);
      for (let i = 0; i < count; i++) indices[i] = i;
      piece.setIndex(new THREE.BufferAttribute(indices, 1));
    }
  }
  return mergeGeometries(pieces);
}
