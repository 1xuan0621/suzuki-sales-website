import { CylinderGeometry, IcosahedronGeometry } from "three";
import type { StreetGeometry } from "./streetGeometry";

const quarterTurn = Math.PI / 2;

function shopWindow(s: StreetGeometry, x: number, z: number, width: number) {
  s.box(0xddd4bc, [width + 0.16, 2.12, 0.16], [x, 1.42, z]);
  s.box(0x456366, [width, 1.93, 0.12], [x, 1.43, z + 0.1]);
  s.box(0x809698, [width, 0.39, 0.04], [x, 2.18, z + 0.18]);
  s.box(0xd0c7ae, [0.075, 1.95, 0.12], [x, 1.43, z + 0.19]);
  s.box(0xd0c7ae, [width + 0.04, 0.06, 0.12], [x, 1.97, z + 0.19]);
}

function trafficSignal(s: StreetGeometry, x: number, y: number, z: number) {
  // The ochre backplate separates the three visors even against a shaded facade.
  s.box(0xc39149, [1.50, 0.52, 0.20], [x, y, z]);
  s.box(0x323938, [1.43, 0.46, 0.24], [x, y, z + 0.055]);
  const lenses = [0x512e2c, 0x5f5237, 0x12ad5b];
  for (const [i, color] of lenses.entries()) {
    const lampX = x + (i - 1) * 0.45;
    s.cylinder(0x273331, 0.202, 0.202, 0.09, [lampX, y, z + 0.20], [quarterTurn, 0, 0], 18);
    s.cylinder(color, 0.168, 0.168, 0.046, [lampX, y, z + 0.258], [quarterTurn, 0, 0], 18);
    s.box(0x323938, [0.38, 0.045, 0.23], [lampX, y + 0.19, z + 0.24]);
  }
}

export function swiftStreet(s: StreetGeometry) {
  // An open junction splits a terracotta corner building and a small teal storefront.
  s.box(0xbf8569, [6.8, 4.4, 4.2], [-6.45, 2.2, -17.5]);
  s.box(0xd6a582, [7.02, 0.2, 4.42], [-6.45, 3.05, -17.5]);
  s.box(0xa96a50, [6.86, 0.18, 4.24], [-6.45, 0.16, -17.5]);
  for (const x of [-8.5, -6.47, -4.44]) shopWindow(s, x, -15.35, 1.65);
  s.box(0x72998a, [6.4, 3.24, 3.9], [6.2, 1.62, -19.2]);
  s.box(0xdfd9c5, [6.55, 0.17, 4.06], [6.2, 2.76, -19.2]);
  for (const x of [4.26, 6.2, 8.14]) shopWindow(s, x, -17.22, 1.62);

  const pole = 0x586864;
  s.box(0xb0aa97, [0.47, 0.37, 0.48], [-5.0, 0.13, -8.9]);
  s.cylinder(pole, 0.086, 0.13, 2.14, [-5.0, 1.28, -8.9]);
  s.beam(pole, [-5.0, 2.30, -8.9], [-3.26, 2.30, -8.9], 0.10);
  s.beam(pole, [-5.0, 1.85, -8.9], [-4.23, 2.30, -8.9], 0.055);
  trafficSignal(s, -3.38, 2.14, -8.68);

  // A small directional sign marks the opposite corner.
  s.cylinder(pole, 0.055, 0.075, 1.96, [5.12, 0.94, -13.8]);
  s.box(0xe1e2c8, [0.97, 0.41, 0.08], [5.12, 1.85, -13.75]);
  s.box(0x276757, [0.91, 0.35, 0.05], [5.12, 1.85, -13.69]);
  s.box(0xe1e2c8, [0.53, 0.055, 0.035], [5.12, 1.85, -13.65]);
  for (const y of [1.75, 1.95]) {
    s.beam(0xe1e2c8, [5.23, y, -13.65], [5.36, 1.85, -13.65], 0.055);
  }
}

function envelope(s: StreetGeometry, x: number, y: number, z: number, width: number, color: number) {
  const halfWidth = width / 2;
  const halfHeight = width * 0.29;
  const stroke = width * 0.062;
  for (const side of [-1, 1]) {
    s.box(color, [width, stroke, stroke], [x, y + side * halfHeight, z]);
    s.box(color, [stroke, halfHeight * 2, stroke], [x + side * halfWidth, y, z]);
    s.beam(color, [x + side * halfWidth, y + halfHeight, z], [x, y - halfHeight * 0.16, z], stroke);
  }
}

function postbox(s: StreetGeometry, x: number, z: number, body: number, trim: number) {
  const metal = 0x494e47;
  const ivory = 0xf3e6c4;
  s.box(0x9d9c89, [0.7, 0.13, 0.62], [x, 0.16, z]);
  s.cylinder(metal, 0.115, 0.16, 0.54, [x, 0.42, z]);
  s.box(trim, [0.76, 0.09, 0.60], [x, 0.67, z]);
  s.box(body, [0.72, 0.87, 0.56], [x, 1.13, z]);
  // A barrel roof, deep letter slot and cream envelope distinguish the boxes from bins.
  const cap = new CylinderGeometry(0.365, 0.365, 0.6, 20);
  cap.rotateX(quarterTurn);
  cap.scale(1, 0.62, 1);
  s.add(body, cap, [x, 1.54, z]);
  s.box(trim, [0.69, 0.085, 0.12], [x, 1.45, z + 0.30]);
  s.box(0x2e302b, [0.49, 0.095, 0.045], [x, 1.37, z + 0.302]);
  envelope(s, x, 1.05, z + 0.301, 0.31, ivory);
  s.box(trim, [0.60, 0.038, 0.05], [x, 0.78, z + 0.287]);
}

export function vitaraStreet(s: StreetGeometry) {
  const jade = 0x316b59;
  const stone = 0xd4c9b1;
  // A stepped parapet and arcade identify the low-rise neighborhood post office.
  s.box(stone, [8.7, 3.02, 3.6], [-4.55, 1.51, -16.0]);
  s.box(0xe0d9c5, [4.74, 0.30, 3.6], [-4.75, 3.16, -16.0]);
  s.box(jade, [8.96, 0.22, 1.12], [-4.55, 2.58, -14.0]);
  s.box(0x9bb19a, [9.02, 0.075, 1.2], [-4.55, 2.72, -14.0]);
  for (const x of [-7.72, -5.15, -2.60]) shopWindow(s, x, -14.14, 1.97);
  for (const x of [-8.65, -0.47]) {
    s.box(stone, [0.27, 2.48, 0.44], [x, 1.25, -13.57]);
    s.box(0x829487, [0.33, 0.38, 0.51], [x, 0.27, -13.57]);
  }
  s.box(jade, [1.01, 0.70, 0.13], [-3.84, 2.67, -13.33]);
  envelope(s, -3.84, 2.67, -13.24, 0.59, 0xf2dfb1);
  s.box(0xabaa95, [1.98, 0.24, 0.94], [-3.93, -0.025, -7.8]);
  postbox(s, -4.39, -7.8, 0xbe302b, 0x8f3029);
  postbox(s, -3.47, -7.8, 0x218352, 0x1e6345);

  // A bench on the right balances the post office without blocking the street view.
  for (const x of [3.65, 5.04]) {
    s.box(0x575c50, [0.13, 0.48, 0.48], [x, 0.31, -10.9]);
    s.beam(0x575c50, [x, 0.4, -11.02], [x, 1.04, -11.18], 0.075);
  }
  for (const z of [-10.7, -10.89, -11.08]) s.box(0x9c7851, [1.84, 0.075, 0.14], [4.35, 0.57, z]);
  for (const y of [0.79, 0.965]) s.box(0xab8258, [1.84, 0.13, 0.07], [4.35, y, -11.16]);
  s.box(0xbfc0aa, [4.1, 2.6, 3.2], [7.25, 1.30, -19.5]);
  shopWindow(s, 6.7, -17.85, 2.10);
}

function produceCrate(s: StreetGeometry, x: number, y: number, z: number, rim: number, citrus = false) {
  const wood = 0xac855b;
  const inner = 0x675b46;
  s.box(inner, [0.87, 0.36, 0.60], [x, y + 0.19, z]);
  for (const dy of [0.08, 0.23, 0.38]) {
    s.box(wood, [0.92, 0.085, 0.66], [x, y + dy, z]);
  }
  for (const dx of [-0.40, 0.40]) {
    s.box(rim, [0.085, 0.45, 0.71], [x + dx, y + 0.22, z]);
  }
  if (citrus) {
    for (const dx of [-0.27, 0, 0.27]) {
      for (const dz of [-0.14, 0.13]) {
        s.add(0xe1a04b, new IcosahedronGeometry(0.14), [x + dx, y + 0.45, z + dz]);
      }
    }
  }
}

export function carryStreet(s: StreetGeometry) {
  const iron = 0x535e59;
  const canvasRed = 0xb4644c;
  const canvasCream = 0xeadbc0;
  // The loading bay is closer than the neighboring buildings: goods and fabric read at car scale.
  s.box(0xb5a68d, [7.60, 3.53, 3.0], [4.8, 1.76, -14.9]);
  s.box(0xb6ada0, [7.82, 0.16, 3.12], [4.8, 3.56, -14.9]);
  for (const x of [3.06, 6.53]) {
    s.box(iron, [3.04, 2.42, 0.15], [x, 1.34, -13.33]);
    s.box(0x97a69d, [2.83, 2.27, 0.11], [x, 1.31, -13.22]);
    for (let i = 0; i < 10; i++) {
      s.box(0x78867e, [2.80, 0.044, 0.055], [x, 0.26 + i * 0.224, -13.15]);
    }
    s.box(iron, [0.31, 0.065, 0.095], [x, 0.4, -13.09]);
  }
  for (const x of [1.35, 8.25]) {
    s.cylinder(iron, 0.047, 0.06, 2.3, [x, 1.25, -10.85]);
    s.beam(iron, [x, 1.68, -10.85], [x, 2.64, -12.2], 0.06);
  }
  const awningStart = 1.06;
  const stripeWidth = 0.575;
  for (let i = 0; i < 13; i++) {
    const x = awningStart + (i + 0.5) * stripeWidth;
    const color = i % 2 ? canvasCream : canvasRed;
    s.box(color, [stripeWidth, 0.075, 2.75], [x, 2.68, -12.05], [0.19, 0, 0]);
    s.box(color, [stripeWidth, 0.265, 0.065], [x, 2.30, -10.715]);
  }
  s.beam(iron, [1.08, 2.38, -10.78], [8.52, 2.38, -10.78], 0.07);
  s.box(0x9c9788, [3.15, 0.28, 2.55], [4.46, -0.01, -8.56]);
  produceCrate(s, 3.54, 0.13, -7.85, iron);
  produceCrate(s, 3.54, 0.57, -7.85, iron, true);
  produceCrate(s, 4.54, 0.13, -8.12, canvasRed, true);
  produceCrate(s, 5.35, 0.13, -9.25, iron);
  produceCrate(s, 5.35, 0.57, -9.25, iron);
  s.box(0x988776, [4.7, 3.30, 3.5], [-7.1, 1.65, -18.45]);
  s.box(0x53665e, [4.84, 0.17, 1.06], [-7.1, 2.55, -16.6]);
  shopWindow(s, -6.95, -16.66, 2.98);
}
