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

function pine(s: StreetGeometry, x: number, z: number, h: number) {
  s.cylinder(0x6a5847, h * 0.035, h * 0.05, h * 0.47, [x, h * 0.235, z], undefined, 6);
  s.cylinder(0x436957, 0, h * 0.27, h * 0.57, [x, h * 0.54, z], undefined, 7);
  s.cylinder(0x567762, 0, h * 0.21, h * 0.55, [x, h * 0.725, z], undefined, 7);
}

function bench(s: StreetGeometry, x: number, z: number) {
  for (const dx of [-0.86, 0.86]) {
    s.box(0x50625e, [0.14, 0.46, 0.51], [x + dx, 0.23, z]);
    s.box(0x50625e, [0.1, 0.49, 0.09], [x + dx, 0.67, z - 0.23]);
  }
  s.box(0xa38159, [2.22, 0.10, 0.52], [x, 0.48, z]);
  s.box(0xb48d62, [2.22, 0.22, 0.085], [x, 0.85, z - 0.21]);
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

  s.atBearing(88, side => {
    mountainRidge(side, 0x728b80, -23, [4, 3, 2, 2.4, 2.7, 3.3, 3.8, 3.4, 3, 2.6, 2.1, 1.8, 2.2, 2.8, 3.3, 3.2, 3.6]);
    // A covered trail map marks the path into the pines.
    for (const x of [-3.05, -0.95]) side.box(0x795b43, [0.16, 2.08, 0.17], [x, 1.04, -13.4]);
    side.box(0x6a5143, [2.26, 1.26, 0.17], [-2, 1.41, -13.4]);
    side.box(0xc5c79c, [2.02, 1.02, 0.06], [-2, 1.42, -13.27]);
    side.box(0x506b56, [2.55, 0.15, 0.88], [-2, 2.13, -13.4], [-0.10, 0, 0]);
    const trail: Point[] = [[-2.83, 1.07, -13.21], [-2.36, 1.38, -13.21], [-1.95, 1.25, -13.21], [-1.37, 1.76, -13.21]];
    for (let i = 1; i < trail.length; i++) side.beam(0x96805a, trail[i - 1], trail[i], 0.065);
    for (const [x, z, h] of [[-9, -14, 3.4], [-6.8, -16, 4.5], [4, -15, 3.7], [6.8, -16.3, 4.2]]) pine(side, x, z, h);
  });
  s.atBearing(178, back => {
    mountainRidge(back, 0x82938b, -22, [3.2, 3.7, 3.1, 2.6, 2.1, 2.4, 3.1, 3.8, 3.9, 3.3, 2.9, 2.1, 2.4, 2.2, 1.9, 2.6, 3.3]);
    // Open timber shelter with a pitched roof and a picnic table.
    for (const x of [-1.9, 1.9]) {
      for (const z of [-15.6, -13.3]) back.box(0x876a4b, [0.19, 2.27, 0.19], [x, 1.135, z]);
    }
    for (const sign of [-1, 1]) {
      back.box(0x667266, [2.55, 0.16, 3.35], [sign * 1.20, 2.49, -14.45], [0, 0, -sign * 0.33]);
      back.box(0x977957, [2.6, 0.12, 0.32], [0, 0.48, -14.45 + sign * 0.73]);
    }
    for (const x of [-0.85, 0.85]) back.box(0x796047, [0.17, 0.76, 1.55], [x, 0.38, -14.45]);
    back.box(0xaf8a60, [2.75, 0.12, 0.82], [0, 0.8, -14.45]);
    pine(back, -6.4, -15, 4.9);
    pine(back, 7, -14.5, 3.7);
  });
  s.atBearing(269, side => {
    mountainRidge(side, 0x6d867f, -21, [3.4, 3.8, 4.1, 3.9, 3.5, 2.8, 2.2, 1.7, 1.4, 1.8, 2.5, 2.9, 3.3, 4.1, 4.3, 3.9, 3.5]);
    side.box(0x929085, [10.4, 0.32, 2.8], [0, 0.16, -14.2]);
    side.box(0xb7ac92, [10.6, 0.13, 2.95], [0, 0.375, -14.2]);
    for (const x of [-3.6, 0, 3.6]) side.box(0x72634e, [0.16, 0.9, 0.16], [x, 0.88, -15.5]);
    side.box(0xa48a64, [7.35, 0.12, 0.12], [0, 1.26, -15.5]);
    for (const [x, z, h] of [[-8.1, -15, 3.6], [-6.1, -16.8, 4.2], [7.5, -16, 3.9]]) pine(side, x, z, h);
  });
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

function shadeTree(s: StreetGeometry, x: number, z: number, h: number) {
  s.cylinder(0x776c57, 0.09, 0.14, h * 0.63, [x, h * 0.315, z], undefined, 6);
  const crown = new THREE.IcosahedronGeometry(1, 0);
  crown.scale(h * 0.32, h * 0.39, h * 0.32);
  s.add(0x63826b, crown, [x, h * 0.72, z], [0, x, 0.12]);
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

  // More bays along the side of the charging court, then a planted island.
  s.atBearing(90, side => {
    side.box(0xb2c4bc, [12.4, 0.17, 1.45], [-2.3, 0.09, -14.1]);
    for (const x of [-6.65, -3.15, 0.35]) {
      charger(side, x, -14.1);
      side.box(0xdce4d9, [0.08, 0.02, 3.55], [x + 1.55, 0.015, -11.6]);
      side.box(0x758f87, [1.32, 0.13, 0.22], [x, 0.069, -12.8]);
    }
    side.box(0xbcc7b7, [5.25, 0.36, 1.75], [7.1, 0.18, -15.8]);
    side.box(0x92a28a, [5.02, 0.07, 1.51], [7.1, 0.39, -15.8]);
    shadeTree(side, 5.65, -15.8, 3.75);
    shadeTree(side, 8.5, -15.82, 3.05);
  });
  s.atBearing(180, back => {
    // Ventilated battery cabinets share a service yard behind the charging bays.
    back.box(0xadbbb2, [13.2, 0.2, 3.3], [-1.8, 0.1, -16.2]);
    for (const x of [-6.15, -3.25, -0.35]) {
      back.box(0xbfcfc9, [2.52, 2.05, 1.65], [x, 1.22, -16.25]);
      back.box(0x5d8482, [2.65, 0.12, 1.81], [x, 2.29, -16.25]);
      back.box(0x7b9894, [0.94, 1.28, 0.09], [x - 0.48, 1.26, -15.39]);
      for (const y of [0.83, 1.09, 1.35, 1.61]) back.box(0xa4b9ae, [0.81, 0.08, 0.06], [x - 0.48, y, -15.32]);
      back.box(0x526c69, [0.08, 0.23, 0.07], [x + 0.82, 1.32, -15.37]);
    }
    for (const x of [3.5, 6.3, 9.1]) back.box(0x99a9a3, [0.12, 1.28, 0.15], [x, 0.64, -15.25]);
    for (const y of [0.48, 1.15]) back.box(0xb4c2b8, [5.72, 0.09, 0.11], [6.3, y, -15.25]);
  });
  s.atBearing(270, side => {
    // A pylon with a plug symbol marks the driveway, beside a shaded waiting area.
    side.box(0x778f89, [1.58, 0.21, 0.89], [3.55, 0.105, -12.6]);
    side.box(0x558e87, [1.25, 2.72, 0.44], [3.55, 1.51, -12.6]);
    side.box(0xe3ede2, [1.01, 1.47, 0.05], [3.55, 1.98, -12.35]);
    side.box(0x438d81, [0.47, 0.38, 0.08], [3.55, 2.13, -12.29]);
    for (const dx of [-0.14, 0.14]) side.box(0x438d81, [0.075, 0.21, 0.07], [3.55 + dx, 2.41, -12.29]);
    side.beam(0x438d81, [3.55, 1.98, -12.29], [3.55, 1.77, -12.29], 0.074);
    side.beam(0x438d81, [3.55, 1.77, -12.29], [3.76, 1.65, -12.29], 0.074);
    bench(side, -2.4, -13.45);
    bench(side, -5.8, -13.45);
    for (const [x, h] of [[-8.0, 3.8], [-0.65, 3.5], [8.2, 4.2]]) shadeTree(side, x, -15.5, h);
  });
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

  s.atBearing(90, side => {
    // The river bends past a landing. A timber jetty projects over the inlet.
    side.box(0x74a5ab, [25, 0.09, 11.5], [-0.6, 0.07, -17.77]);
    side.box(0xc2b39a, [24.1, 0.22, 0.66], [-0.9, 0.11, -11.9]);
    side.box(0x9b8163, [3.22, 0.18, 4.7], [-2.55, 0.42, -14.1]);
    for (const x of [-3.88, -1.22]) {
      for (const z of [-12.5, -15.9]) side.cylinder(0x736957, 0.11, 0.13, 0.85, [x, 0.425, z], undefined, 7);
    }
    for (const z of [-14.4, -15.04, -15.68]) side.box(0xb69a77, [3.18, 0.027, 0.045], [-2.55, 0.517, z]);
    side.box(0x637f80, [0.13, 1.77, 0.13], [0.05, 0.885, -12.4]);
    side.add(0xcb704b, new THREE.TorusGeometry(0.38, 0.105, 6, 16), [0.05, 1.13, -12.27]);
    for (const x of [3.1, 5.2, 7.3, 9.4]) side.box(0x7e9390, [0.1, 0.87, 0.12], [x, 0.435, -11.9]);
    side.box(0x9caaa0, [6.46, 0.1, 0.14], [6.25, 0.87, -11.9]);
  });
  s.atBearing(180, back => {
    // Terraced riverbank park and its open shade pavilion on the inland side.
    for (let i = 0; i < 3; i++) {
      const height = 0.2 + i * 0.2;
      back.box(0xb5b0a1, [10.6, height, 0.74], [-1.4, height / 2, -12.95 - i * 0.72]);
    }
    back.box(0xb9b4a3, [11.15, 0.59, 3.4], [-1.4, 0.295, -16.38]);
    for (const x of [-4.6, 0.05]) {
      for (const z of [-15.1, -17.55]) back.box(0x6e837a, [0.17, 1.98, 0.17], [x, 1.58, z]);
    }
    back.box(0x758d82, [5.6, 0.16, 3.4], [-2.28, 2.63, -16.32], [-0.085, 0, 0]);
    back.box(0x9d8a71, [3.2, 0.12, 0.55], [-2.28, 1.06, -16.32]);
    for (const x of [-3.5, -1.05]) back.box(0x6a7369, [0.17, 0.46, 0.45], [x, 0.82, -16.32]);
    shadeTree(back, 6.0, -14.4, 4.1);
    shadeTree(back, 8.55, -16.8, 3.7);
    shadeTree(back, -9.1, -15.6, 4.4);
  });
  s.atBearing(270, side => {
    // Bicycle parking and benches follow the tree-lined promenade.
    side.box(0xae9b88, [18.9, 0.11, 2.9], [-0.8, 0.055, -13.9]);
    for (const x of [-6.8, -5.9, -5.0]) {
      for (const z of [-13.5, -14.45]) side.cylinder(0x617e7e, 0.045, 0.045, 0.74, [x, 0.47, z], undefined, 6);
      side.beam(0x617e7e, [x, 0.85, -13.5], [x, 0.85, -14.45], 0.09);
    }
    bench(side, -0.5, -14.25);
    bench(side, 4.1, -14.25);
    for (const [x, z, h] of [[-9.3, -15.25, 3.8], [-3.0, -16.1, 4.6], [2.2, -16.2, 3.9], [7.1, -15.4, 4.25]]) shadeTree(side, x, z, h);
  });
}
