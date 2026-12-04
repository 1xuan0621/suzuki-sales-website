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

function trafficSignal(s: StreetGeometry, x: number, y: number, z: number, red = false) {
  // The ochre backplate separates the three visors even against a shaded facade.
  s.box(0xc39149, [1.50, 0.52, 0.20], [x, y, z]);
  s.box(0x323938, [1.43, 0.46, 0.24], [x, y, z + 0.055]);
  const lenses = red ? [0xee5947, 0x5f5237, 0x35594a] : [0x512e2c, 0x5f5237, 0x12ad5b];
  for (const [i, color] of lenses.entries()) {
    const lampX = x + (i - 1) * 0.45;
    s.cylinder(0x273331, 0.202, 0.202, 0.09, [lampX, y, z + 0.20], [quarterTurn, 0, 0], 18);
    s.cylinder(color, 0.168, 0.168, 0.046, [lampX, y, z + 0.258], [quarterTurn, 0, 0], 18);
    s.box(0x323938, [0.38, 0.045, 0.23], [lampX, y + 0.19, z + 0.24]);
  }
}

function streetFront(s: StreetGeometry, x: number, z: number, width: number, height: number, wall: number, trim: number) {
  s.box(wall, [width, height, 3.2], [x, height / 2, z - 1.6]);
  s.box(trim, [width + 0.16, 0.16, 3.42], [x, height, z - 1.54]);
  for (const offset of [-0.32, 0, 0.32]) shopWindow(s, x + width * offset, z, width * 0.24);
}

function busShelter(s: StreetGeometry, x: number, z: number) {
  const steel = 0x5e7772;
  s.box(0xb3c4bd, [3.85, 1.21, 0.08], [x, 1.35, z - 0.52]);
  for (const dx of [-1.9, 0, 1.9]) s.box(steel, [0.095, 2.20, 0.11], [x + dx, 1.10, z - 0.50]);
  s.box(0xe3c683, [4.25, 0.15, 1.48], [x, 2.20, z]);
  s.box(steel, [4.24, 0.09, 0.09], [x, 2.13, z + 0.70]);
  s.box(0x9a7058, [2.72, 0.10, 0.44], [x - 0.25, 0.56, z - 0.04]);
  for (const dx of [-1.36, 0.80]) s.box(steel, [0.10, 0.51, 0.30], [x + dx, 0.26, z - 0.04]);
  s.box(steel, [0.09, 1.96, 0.09], [x + 2.15, 0.98, z + 0.64]);
  s.box(0x32645e, [0.52, 0.70, 0.08], [x + 2.15, 1.70, z + 0.64]);
  s.box(0xf3e4bc, [0.34, 0.32, 0.03], [x + 2.15, 1.74, z + 0.70]);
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

  s.atBearing(60, (side) => {
    streetFront(side, 0.6, -16, 9.2, 3.55, 0xc39f79, 0xe0c8a8);
    busShelter(side, -3.15, -9.4);
  });
  s.atBearing(116, (side) => {
    streetFront(side, 0, -14.7, 10.1, 2.93, 0x8ea8a0, 0xb8ccbc);
    side.box(0xc58d69, [5.25, 0.16, 1.34], [1.72, 2.48, -14.21], [0.13, 0, 0]);
    for (const x of [-4.3, -3.15, -2.0]) {
      side.cylinder(0x697774, 0.10, 0.13, 0.78, [x, 0.39, -9.7], undefined, 8);
      side.cylinder(0xd3c8a3, 0.10, 0.10, 0.10, [x, 0.68, -9.7], undefined, 8);
    }
  });
  // The far crossing has a second signal for cross traffic and its own shopfront.
  s.atBearing(172, (back) => {
    streetFront(back, -3.85, -16.7, 10.1, 3.76, 0xba846e, 0xddbd9d);
    back.cylinder(pole, 0.072, 0.108, 2.36, [4.48, 1.18, -9.4]);
    back.beam(pole, [4.48, 2.31, -9.4], [3.14, 2.31, -9.4], 0.09);
    trafficSignal(back, 3.28, 2.09, -9.28, true);
  });
  s.atBearing(221, (side) => {
    streetFront(side, 0.7, -15.9, 9.7, 3.09, 0xc8b59a, 0x9d8578);
    for (const x of [-3.8, -2.45, -1.1, 0.25]) side.box(0xd7d0b9, [0.58, 0.014, 1.8], [x, 0.14, -9.4]);
  });
  s.atBearing(270, (side) => {
    streetFront(side, -0.7, -15.8, 10.2, 3.35, 0x9da29b, 0xc4c7bb);
    const canopyX = 1.55;
    for (let i = 0; i < 7; i++) {
      const x = canopyX - 2.22 + i * 0.74;
      side.box(i % 2 ? 0xeee0c2 : 0xbd7d65, [0.74, 0.1, 1.52], [x, 2.54, -15.18], [0.14, 0, 0]);
    }
    for (const x of [-0.68, 3.78]) side.box(0x816759, [0.075, 2.4, 0.095], [x, 1.20, -14.48]);
    for (const x of [2.24, 4.0]) {
      side.cylinder(0xd1b898, 0.46, 0.46, 0.09, [x, 0.76, -10.24]);
      side.cylinder(0x675e55, 0.075, 0.15, 0.73, [x, 0.37, -10.24], undefined, 8);
      for (const dx of [-0.65, 0.66]) {
        side.cylinder(0xb58c6b, 0.21, 0.21, 0.08, [x + dx, 0.44, -10.3], undefined, 8);
        side.cylinder(0x887865, 0.09, 0.16, 0.41, [x + dx, 0.21, -10.3], undefined, 8);
      }
    }
  });
  s.atBearing(316, (side) => {
    streetFront(side, 0.15, -17.4, 7.9, 2.88, 0xaf957d, 0xcfb998);
  });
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

  // The side entrance has a bank of parcel lockers with inset doors and latches.
  s.atBearing(62, (side) => {
    streetFront(side, -1.0, -15.5, 9.8, 3.17, 0xc9c4ae, 0xc1c7ad);
    side.box(0x456a5e, [3.18, 1.72, 0.55], [-2.85, 0.86, -9.36]);
    side.box(jade, [3.45, 0.12, 0.82], [-2.85, 1.78, -9.32]);
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 3; row++) {
        const x = -4.01 + col * 0.77;
        const y = 0.36 + row * 0.52;
        side.box(row === 2 ? 0xa8baa9 : 0x82a296, [0.73, 0.48, 0.06], [x, y, -9.06]);
        side.box(0x587367, [0.035, 0.115, 0.038], [x + 0.25, y, -9.016]);
      }
    }
  });
  s.atBearing(114, (side) => {
    streetFront(side, -0.8, -15.7, 9.5, 2.95, 0xb5ad99, 0xe1d5be);
    side.box(0x66907b, [7.8, 0.16, 1.28], [-0.8, 2.56, -15.12]);
    for (const x of [-4.2, 2.6]) side.box(0xc4baa1, [0.2, 2.50, 0.20], [x, 1.25, -14.6]);
  });
  s.atBearing(166, (back) => {
    streetFront(back, 2.7, -15.8, 9.2, 3.25, 0xc6bea5, 0xe1d7bd);
    back.cylinder(0x556d62, 0.075, 0.115, 2.19, [-3.25, 1.10, -9.4]);
    back.cylinder(0x496459, 0.45, 0.45, 0.15, [-3.25, 2.05, -9.4], [quarterTurn, 0, 0], 18);
    back.cylinder(0xe9e2cd, 0.38, 0.38, 0.09, [-3.25, 2.05, -9.29], [quarterTurn, 0, 0], 18);
    back.beam(0x53665c, [-3.25, 2.05, -9.23], [-3.40, 2.18, -9.23], 0.045);
    back.beam(0x53665c, [-3.25, 2.05, -9.23], [-3.04, 2.22, -9.23], 0.035);
  });
  s.atBearing(220, (side) => {
    streetFront(side, 0.45, -16.6, 10.3, 3.49, 0xb5b7a1, 0xd2cfb5);
    side.box(jade, [3.15, 0.55, 0.10], [-2.40, 2.85, -16.47]);
    envelope(side, -2.40, 2.85, -16.39, 0.77, 0xe8d8b1);
  });
  s.atBearing(274, (side) => {
    streetFront(side, 0.6, -15.35, 9.1, 2.83, 0xd2c2a8, 0xaa9986);
    side.box(0xa79983, [3.47, 0.28, 1.12], [-2.35, 0.14, -10.2]);
    for (const x of [-3.45, -1.29]) side.box(0x596a5b, [0.12, 0.43, 0.44], [x, 0.44, -10.2]);
    side.box(0x9c7655, [2.77, 0.12, 0.48], [-2.37, 0.66, -10.2]);
    // A noticeboard accompanies the bench, with the postal mark and pinned notices.
    for (const x of [2.8, 4.46]) side.box(jade, [0.1, 1.8, 0.13], [x, 0.90, -10.5]);
    side.box(jade, [1.82, 1.13, 0.15], [3.63, 1.42, -10.49]);
    side.box(0xc0ad8a, [1.64, 0.84, 0.045], [3.63, 1.34, -10.39]);
    side.box(0xece0c3, [0.48, 0.55, 0.024], [3.24, 1.36, -10.35], [0, 0, -0.08]);
    side.box(0xd3dfc7, [0.54, 0.34, 0.024], [3.99, 1.47, -10.35], [0, 0, 0.05]);
    envelope(side, 3.63, 1.86, -10.39, 0.33, 0xe5d6ac);
  });
  s.atBearing(319, (side) => {
    streetFront(side, -0.4, -16.7, 8.5, 3.04, 0xb7bca7, 0xd8ceaf);
  });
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

  // Produce stands and the packing sheds occupy different sides of the market.
  s.atBearing(63, (side) => {
    streetFront(side, -1.3, -16.8, 10.1, 3.14, 0xb79f88, 0xd1b397);
    for (const x of [-5.42, -1.33]) side.box(iron, [0.095, 2.15, 0.12], [x, 1.08, -10.3]);
    side.box(0x467c73, [4.65, 0.12, 2.18], [-3.38, 2.18, -10.82], [0.10, 0, 0]);
    side.box(0x749987, [4.65, 0.24, 0.10], [-3.38, 1.99, -9.73]);
    side.box(0xb39a72, [4.04, 0.72, 1.2], [-3.39, 0.36, -10.54]);
    for (const x of [-4.71, -3.43, -2.15]) produceCrate(side, x, 0.72, -10.46, 0x6b795d, true);
  });
  s.atBearing(115, (side) => {
    marketShed(side, 0, -15.7, 11.0, 0xafaa9c, 0x6f8886);
    side.box(0x7d8b73, [1.26, 0.72, 0.96], [3.62, 0.36, -9.80]);
    side.box(0xa2aa8a, [1.31, 0.085, 1.03], [3.62, 0.74, -9.80]);
  });
  s.atBearing(172, (back) => {
    marketShed(back, -1.3, -15.65, 11.8, 0xbaa794, 0xbb9679);
    // A parcel cart with a tall handle and two rows of taped produce cartons.
    const cartX = 3.4;
    const z = -9.65;
    back.box(0x79837d, [1.95, 0.13, 0.85], [cartX, 0.27, z]);
    for (const x of [cartX - 0.72, cartX + 0.72]) {
      back.cylinder(0x4e5853, 0.18, 0.18, 0.16, [x, 0.18, z + 0.35], [quarterTurn, 0, 0], 10);
    }
    for (const dz of [-0.3, 0.3]) back.beam(iron, [cartX + 0.87, 0.3, z + dz], [cartX + 1.06, 1.16, z + dz], 0.062);
    back.beam(iron, [cartX + 1.06, 1.16, z - 0.3], [cartX + 1.06, 1.16, z + 0.3], 0.065);
    for (const [dx, y] of [[-0.45, 0.60], [0.36, 0.60], [-0.34, 1.13]]) {
      back.box(0xb98d62, [0.78, 0.53, 0.70], [cartX + dx, y, z]);
      back.box(0xd7b485, [0.13, 0.539, 0.717], [cartX + dx, y, z]);
    }
  });
  s.atBearing(223, (side) => {
    streetFront(side, 0.6, -16, 10.5, 3.04, 0xc1b39b, 0xa49b85);
    side.box(0xb8785e, [5.2, 0.18, 1.72], [1.6, 2.47, -15.25], [0.11, 0, 0]);
    // A produce scale and shallow metal pan sit on the counter beside a full crate.
    side.box(0xad8c6e, [2.72, 0.65, 0.99], [-3.4, 0.33, -9.9]);
    side.box(0xd3bc92, [2.81, 0.10, 1.06], [-3.4, 0.68, -9.9]);
    produceCrate(side, -4.1, 0.74, -9.9, 0x6b795d, true);
    side.box(0x597f74, [0.57, 0.49, 0.42], [-2.66, 0.97, -9.87]);
    side.cylinder(0x567869, 0.31, 0.31, 0.14, [-2.66, 1.05, -9.63], [quarterTurn, 0, 0], 14);
    side.cylinder(0xebe4c8, 0.255, 0.255, 0.05, [-2.66, 1.05, -9.54], [quarterTurn, 0, 0], 14);
    side.beam(0xa7614c, [-2.66, 1.05, -9.51], [-2.79, 1.17, -9.51], 0.032);
    side.cylinder(0xa5aaa0, 0.46, 0.24, 0.13, [-2.66, 1.33, -9.87]);
  });
  s.atBearing(270, (side) => {
    marketShed(side, 0.5, -14.9, 9.4, 0xa5aca1, 0x858f7e);
    for (const x of [-4.4, -3.36, -2.32]) produceCrate(side, x, 0, -9.5, 0x687762);
    produceCrate(side, -4.4, 0.44, -9.5, 0x687762, true);
  });
  s.atBearing(318, (side) => {
    streetFront(side, 0.1, -17.25, 8.1, 3.17, 0xc3a88a, 0xa89078);
  });
}

function marketShed(s: StreetGeometry, x: number, z: number, width: number, wall: number, shutter: number) {
  s.box(wall, [width, 3.09, 3.1], [x, 1.54, z - 1.55]);
  s.box(0xa5a398, [width + 0.3, 0.19, 3.56], [x, 3.13, z - 1.46]);
  for (const offset of [-0.24, 0.24]) {
    const doorX = x + width * offset;
    s.box(0x687670, [width * 0.38, 2.50, 0.10], [doorX, 1.25, z + 0.03]);
    s.box(shutter, [width * 0.36, 2.32, 0.14], [doorX, 1.20, z + 0.07]);
    for (const y of [0.42, 0.81, 1.20, 1.59, 1.98]) {
      s.box(0x879087, [width * 0.36, 0.048, 0.045], [doorX, y, z + 0.16]);
    }
  }
}
