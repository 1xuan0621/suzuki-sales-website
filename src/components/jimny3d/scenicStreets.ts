import * as THREE from "three";
import type { StreetGeometry } from "./streetGeometry";

type Point = [number, number, number];

/** A folded ridgeline, with a broad shoulder between the crest and the foot. */
function mountainRidge(s: StreetGeometry, color: number, z: number, heights: number[]) {
  const vertices: number[] = [];
  function section(i: number): Point[] {
    const x = -24 + i * 3;
    const height = heights[i];
    return [
      [x, -0.14, z + 3.8],
      [x + 0.5 * Math.sin(i * 2.5), height * (0.38 + 0.12 * Math.cos(i)), z + 2.1],
      [x, height, z - 0.8 * Math.sin(i * 1.8)],
    ];
  }
  let left = section(0);
  for (let i = 1; i < heights.length; i++) {
    const right = section(i);
    for (let row = 0; row < 2; row++) {
      vertices.push(...left[row], ...right[row], ...left[row + 1],
        ...right[row], ...right[row + 1], ...left[row + 1]);
    }
    left = right;
  }
  const ridge = new THREE.BufferGeometry();
  ridge.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  ridge.computeVertexNormals();
  s.add(color, ridge);
}

export function jimnyStreet(s: StreetGeometry) {
  mountainRidge(s, 0x889caa, -26, [3.2, 4.3, 4, 5.2, 4.3, 4.8, 3.7, 2.9, 2.7, 3.5, 3.2, 4.4, 5.1, 4.6, 4.2, 5.3, 4.8]);
  mountainRidge(s, 0x607c7d, -20, [2.6, 3.4, 3.9, 3.2, 3.6, 2.7, 2.1, 1.6, 1.2, 1.3, 1.8, 2.4, 2.2, 3.1, 3.3, 3.5, 2.8]);

  // Split timber rails follow the outside of the bend, opening onto the pass.
  const fence: Point[] = [[-12, 0, -7.8], [-9.6, 0, -8.8], [-7.2, 0, -9.55], [-4.8, 0, -10.0], [-2.4, 0, -10.25]];
  for (const [i, [x, , z]] of fence.entries()) {
    s.box(0x695446, [0.18, 1.12, 0.2], [x, 0.56, z]);
    s.box(0xb59978, [0.19, 0.045, 0.21], [x, 1.12, z]);
    if (i === 0) continue;
    const [prevX, , prevZ] = fence[i - 1];
    for (const y of [0.42, 0.87]) {
      s.beam(0x91755a, [prevX, y, prevZ - 0.08], [x, y, z - 0.08], 0.12, 0.14);
    }
  }

  for (const [x, y, z] of [[3.6, 1.23, -8.8], [5.7, 1.12, -10.65]]) {
    s.box(0x5e625f, [0.075, y, 0.09], [x, y / 2, z]);
    s.box(0x4c483f, [0.90, 0.72, 0.07], [x, y, z]);
    s.box(0xe7aa43, [0.82, 0.64, 0.025], [x, y, z + 0.046]);
    const arrow = new THREE.Shape();
    arrow.moveTo(0.23, 0.255);
    arrow.lineTo(-0.02, 0.255);
    arrow.lineTo(-0.25, 0);
    arrow.lineTo(-0.02, -0.255);
    arrow.lineTo(0.23, -0.255);
    arrow.lineTo(-0.01, 0);
    arrow.closePath();
    s.add(0x312f2c, new THREE.ShapeGeometry(arrow), [x, y, z + 0.061]);
  }
}

function charger(s: StreetGeometry, x: number, z: number) {
  s.box(0x6c8886, [0.90, 0.12, 0.73], [x, 0.06, z]);
  s.box(0x67aaa1, [0.72, 1.68, 0.45], [x, 0.94, z]);
  s.box(0xe4efeb, [0.61, 1.5, 0.06], [x, 0.98, z + 0.24]);
  s.box(0x2d5055, [0.44, 0.38, 0.045], [x - 0.016, 1.35, z + 0.29]);
  s.box(0x89c6ba, [0.27, 0.15, 0.025], [x - 0.04, 1.37, z + 0.322]);
  s.box(0x479085, [0.57, 0.075, 0.085], [x, 1.73, z + 0.23]);

  // The cable hangs out from the housing and returns to its dock on the front.
  const cable = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.33, 1.32, 0.08), new THREE.Vector3(0.51, 1.19, 0.18),
    new THREE.Vector3(0.55, 0.58, 0.29), new THREE.Vector3(0.47, 0.34, 0.34),
    new THREE.Vector3(0.31, 0.36, 0.36), new THREE.Vector3(0.23, 0.77, 0.36),
    new THREE.Vector3(0.20, 1.03, 0.35),
  ]);
  s.add(0x324749, new THREE.TubeGeometry(cable, 16, 0.032, 5, false), [x, 0, z]);
  s.beam(0x324749, [x + 0.20, 0.99, z + 0.35], [x + 0.13, 1.13, z + 0.32], 0.08);
}

export function eVitaraStreet(s: StreetGeometry) {
  const roofX = -4.9;
  const roofY = 2.35;
  const roofZ = -9.7;
  // The open-sided canopy has a shallow solar roof and a visible mint fascia.
  s.box(0xc6d9d6, [6.2, 0.16, 3.15], [roofX, roofY, roofZ]);
  s.box(0x4a9690, [6.25, 0.125, 0.11], [roofX, roofY, roofZ + 1.56]);
  for (let i = 0; i < 5; i++) {
    s.box(0x55777c, [1.12, 0.045, 2.65], [roofX - 2.36 + i * 1.18, roofY + 0.102, roofZ]);
  }
  for (const x of [-7.0, -3.0]) {
    s.box(0xbccbc8, [0.55, 0.12, 0.58], [x, 0.06, roofZ - 0.8]);
    s.beam(0xe0e7df, [x, 0.1, roofZ - 0.8], [x, roofY - 0.09, roofZ - 0.55], 0.16, 0.2);
    s.beam(0xc0d3ce, [x, 1.2, roofZ - 0.7], [x, roofY - 0.09, roofZ + 0.72], 0.11, 0.15);
    s.box(0xeaf1e3, [0.12, 0.065, 1.8], [x, roofY - 0.11, roofZ + 0.11]);
  }
  charger(s, -3.18, -8.6);
  charger(s, -5.69, -9.05);

  // Set-back glass hall with an inset clerestory and alternating mullions.
  s.box(0x9bbcb8, [8.9, 1.64, 2.5], [7.0, 0.82, -14.6]);
  s.box(0xdce7de, [9.25, 0.16, 2.95], [7.0, 1.72, -14.6]);
  s.box(0x839f9e, [5.7, 0.48, 1.4], [7.5, 1.99, -14.85]);
  s.box(0xe5eade, [6.0, 0.09, 1.7], [7.5, 2.27, -14.85]);
  for (const x of [2.7, 3.77, 4.84, 5.91, 6.98, 8.05, 9.12, 10.19, 11.26]) {
    s.box(0xe4eadf, [0.085, 1.64, 0.13], [x, 0.82, -13.31]);
  }
}

export function sCrossStreet(s: StreetGeometry) {
  s.box(0x74a5ab, [48, 0.09, 11.5], [0, 0.07, -17.77]);
  for (const [x, z, length] of [[-5.4, -12.75, 2.8], [4.7, -12.8, 1.3], [-6.6, -13.6, 3.3], [5.1, -14.0, 2.6], [-1.7, -16.4, 2.1]]) {
    s.box(0x9ebcb9, [length, 0.012, 0.052], [x, 0.126, z]);
  }

  const bridgeColor = 0xae6756;
  const span = 12.5;
  const deckY = 1.13;
  const nearZ = -15.55;
  const farZ = nearZ - 1.05;
  const bridgeX = 3.55;
  s.box(0x84675e, [span + 1.1, 0.23, 1.27], [bridgeX, deckY - 0.13, (nearZ + farZ) / 2]);
  for (const side of [-1, 1]) {
    const x = bridgeX + side * span / 2;
    s.box(0x8d9893, [0.58, 1.00, 1.6], [x, 0.52, (nearZ + farZ) / 2]);
  }
  // Two tied arches with sparse vertical hangers keep the span open to the water.
  for (const z of [farZ, nearZ]) {
    s.box(bridgeColor, [span + 0.45, 0.15, 0.16], [bridgeX, deckY, z]);
    let previous: Point = [bridgeX - span / 2, deckY, z];
    for (let i = 1; i <= 20; i++) {
      const t = i / 20;
      const x = bridgeX + (t - 0.5) * span;
      const y = deckY + 1.85 * 4 * t * (1 - t);
      const point: Point = [x, y, z];
      s.beam(bridgeColor, previous, point, 0.17, 0.15);
      if (i % 2 === 0 && i < 20) {
        s.beam(0xbc8370, [x, deckY + 0.05, z], point, 0.06);
        if (z === nearZ && i % 4 === 0) s.beam(bridgeColor, point, [x, y, farZ], 0.10);
      }
      previous = point;
    }
  }

  // The closer promenade rail provides depth without obscuring the open span.
  s.box(0xb6bbb2, [32, 0.26, 0.69], [0, 0.13, -11.9]);
  for (const x of [-12, -10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10, 12]) {
    s.box(0x687e7d, [0.09, 0.64, 0.095], [x, 0.57, -11.9]);
  }
  s.box(0x829493, [24.1, 0.07, 0.09], [0, 0.87, -11.9]);
  s.box(0x91a7a2, [24.1, 0.036, 0.045], [0, 0.54, -11.9]);
}
