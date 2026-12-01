import * as THREE from "three";
import {
  batchParts,
  box,
  curvedGlassQuad,
  glazing,
  extrude,
  loftShell,
  part,
  ring,
  rod,
  roundedPath,
  type BaseFinishes,
  type LoftStation,
  type Point,
  type Position,
} from "./primitives";

export interface CarModelHandle {
  model: THREE.Group;
  configure(paint: { hex: string; secondaryHex?: string; custom?: boolean }, accessories: ReadonlySet<string>): void;
}

export function buildOption(name: string, m: BaseFinishes, build: (group: THREE.Group, m: BaseFinishes) => void) {
  const g = new THREE.Group();
  build(g, m);
  const batched = batchParts(g, name);
  batched.visible = false;
  return batched;
}

/**
 * Realistic Taiwan LHD cabin interior visible through translucent bowed windows (+X = driver left).
 */
export function addCabinInterior(
  group: THREE.Group,
  m: BaseFinishes,
  opts: { dashZ: number; dashY: number; floorY: number; seatZ: number[]; seatY: number; cabinW?: number },
) {
  const cw = opts.cabinW ?? 1.28;
  // Cabin floor tub & center console so you never see daylight through the bottom of windows
  const zBack = Math.min(...opts.seatZ) - 0.36;
  const zFront = opts.dashZ + 0.22;
  box(group, m.cabinInterior, [cw, 0.08, zFront - zBack], [0, opts.floorY, (zFront + zBack) * 0.5], 0.02);
  // Sculpted dashboard + instrument binnacle on driver side (+X) + center infotainment screen
  box(group, m.cabinInterior, [cw, 0.16, 0.36], [0, opts.dashY, opts.dashZ], 0.04);
  box(group, m.black, [0.34, 0.09, 0.14], [0.34, opts.dashY + 0.09, opts.dashZ - 0.03], 0.02);
  box(group, m.glossBlack, [0.22, 0.13, 0.025], [0, opts.dashY + 0.12, opts.dashZ - 0.11], 0.01);
  // Center console armrest
  box(group, m.cabinInterior, [0.2, 0.22, 0.85], [0, opts.floorY + 0.18, opts.dashZ - 0.48], 0.03);
  // LHD Steering wheel on +X
  const wheel = ring(group, m.black, 0.135, 0.016, [0.34, opts.dashY + 0.07, opts.dashZ - 0.18]);
  wheel.rotation.x = 0.32;
  rod(
    group,
    m.black,
    [0.34, opts.dashY + 0.03, opts.dashZ - 0.02],
    [0.34, opts.dashY + 0.07, opts.dashZ - 0.18],
    0.024,
  );
  const hubY = opts.dashY + 0.07;
  const hubZ = opts.dashZ - 0.18;
  box(group, m.cabinInterior, [0.105, 0.072, 0.048], [0.34, hubY, hubZ], 0.021);
  for (const dx of [-0.123, 0.123]) {
    rod(group, m.trim, [0.34 + dx, hubY + 0.018, hubZ], [0.34, hubY - 0.016, hubZ], 0.012);
  }
  rod(group, m.trim, [0.34, hubY - 0.125, hubZ - 0.04], [0.34, hubY - 0.015, hubZ], 0.011);
  // Front & rear seats with headrests
  for (const z of opts.seatZ) {
    for (const x of [-0.34, 0.34]) {
      box(group, m.cabinInterior, [0.4, 0.12, 0.4], [x, opts.seatY - 0.22, z + 0.12], 0.04);
      const back = box(group, m.cabinInterior, [0.38, 0.44, 0.1], [x, opts.seatY, z], 0.04);
      back.rotation.x = -0.15;
      box(group, m.black, [0.2, 0.14, 0.08], [x, opts.seatY + 0.28, z - 0.035], 0.03);
    }
  }
}

/**
 * Builds a hollowed-out tapered greenhouse with real 3D A/B/C/(D) pillars, lofted roof cap,
 * and bowed translucent glass panes showing the interior clearly.
 */
export interface GreenhouseSpec {
  beltY: number;
  roofY: number;
  beltW: number;
  roofW: number;
  zFrontBelt: number;
  zFrontRoof: number;
  zRearRoof: number;
  zRearBelt: number;
  zB: number;
  zC?: number; // optional extra rear pillar for 3-window SUVs
  pillarMat: THREE.MeshStandardMaterial;
  bPillarMat: THREE.MeshStandardMaterial;
  roofMat: THREE.MeshStandardMaterial;
  rearBeltW?: number;
  frontBeltW?: number;
  rearRoofW?: number;
  frontRoofW?: number;
  panoramicGlass?: boolean;
}

export function addHollowGreenhouse(group: THREE.Group, m: BaseFinishes, g: GreenhouseSpec) {
  const fBeltW = g.frontBeltW ?? g.beltW - 0.04;
  const rBeltW = g.rearBeltW ?? g.beltW - 0.05;
  const fRoofW = g.frontRoofW ?? g.roofW - 0.03;
  const rRoofW = g.rearRoofW ?? g.roofW - 0.04;
  const zMid = (g.zFrontRoof + g.zRearRoof) * 0.5;

  // Sculpted lofted roof panel meeting A/B/C/D pillars seamlessly with zero gap
  const roofThickness = 0.056;
  const rBot = g.roofY - roofThickness;
  const roofStations: LoftStation[] = [
    {
      z: g.zRearRoof - 0.04,
      profile: [
        [0, rBot],
        [rRoofW + 0.015, rBot],
        [rRoofW + 0.025, g.roofY - 0.02],
        [rRoofW * 0.78, g.roofY + 0.012],
        [0, g.roofY + 0.024],
      ],
    },
    {
      z: g.zRearRoof + 0.14,
      profile: [
        [0, rBot],
        [g.roofW + 0.015, rBot],
        [g.roofW + 0.03, g.roofY - 0.012],
        [g.roofW * 0.82, g.roofY + 0.028],
        [0, g.roofY + 0.046],
      ],
    },
    {
      z: zMid,
      profile: [
        [0, rBot],
        [g.roofW + 0.018, rBot],
        [g.roofW + 0.032, g.roofY - 0.01],
        [g.roofW * 0.84, g.roofY + 0.034],
        [0, g.roofY + 0.052],
      ],
    },
    {
      z: g.zFrontRoof - 0.08,
      profile: [
        [0, rBot],
        [fRoofW + 0.018, rBot],
        [fRoofW + 0.028, g.roofY - 0.012],
        [fRoofW * 0.82, g.roofY + 0.022],
        [0, g.roofY + 0.038],
      ],
    },
    {
      z: g.zFrontRoof + 0.04,
      profile: [
        [0, rBot],
        [fRoofW + 0.015, rBot],
        [fRoofW + 0.022, g.roofY - 0.022],
        [fRoofW * 0.76, g.roofY + 0.004],
        [0, g.roofY + 0.014],
      ],
    },
  ];
  part(group, loftShell(roofStations), g.roofMat);

  if (g.panoramicGlass) {
    box(
      group,
      m.glossBlack,
      [g.roofW * 1.48, 0.018, (g.zFrontRoof - g.zRearRoof) * 0.74],
      [0, g.roofY + 0.042, zMid],
      0.008,
    );
  }

  // Window reveals follow the narrowing roof and the rake of both screens.
  const belt = g.beltY;
  const top = g.roofY - 0.024;
  const extent = (z: number, front: number, rear: number, middle: number, frontWidth: number, rearWidth: number) => {
    const t = THREE.MathUtils.clamp((z - rear) / (front - rear), 0, 1);
    return (
      THREE.MathUtils.lerp(rearWidth, frontWidth, t) + Math.sin(Math.PI * t) * (middle - (frontWidth + rearWidth) / 2)
    );
  };
  const sideWidth = (z: number, y: number) => {
    const lower = extent(z, g.zFrontBelt, g.zRearBelt, g.beltW, fBeltW, rBeltW);
    const upper = extent(z, g.zFrontRoof, g.zRearRoof, g.roofW, fRoofW, rRoofW);
    return THREE.MathUtils.lerp(lower, upper, THREE.MathUtils.clamp((y - belt) / (top - belt), 0, 1));
  };
  const outline = roundedPath(
    [
      [g.zFrontBelt, belt - 0.022],
      [g.zFrontRoof + 0.018, top + 0.012],
      [g.zRearRoof - 0.016, top + 0.012],
      [g.zRearBelt, belt - 0.022],
    ],
    0.022,
  );
  const sill = belt + 0.026;
  const rail = top - 0.038;
  const panes = [
    roundedPath(
      [
        [g.zFrontBelt - 0.114, sill],
        [g.zFrontRoof - 0.066, rail],
        [g.zB + 0.035, rail],
        [g.zB + 0.054, sill],
      ],
      0.035,
    ),
    roundedPath(
      [
        [g.zB - 0.018, sill],
        [g.zB - 0.045, rail],
        [g.zC ?? g.zRearRoof + 0.16, rail],
        [g.zC === undefined ? g.zRearBelt + 0.27 : g.zC - 0.08, sill + 0.014],
      ],
      0.035,
    ),
  ];
  if (g.zC !== undefined) {
    panes.push(
      roundedPath(
        [
          [g.zC - 0.129, sill + 0.018],
          [g.zC - 0.051, rail],
          [g.zRearRoof + 0.1, rail - 0.008],
          [g.zRearBelt + 0.22, sill + 0.064],
        ],
        0.045,
      ),
    );
  }
  outline.holes.push(...panes);
  g.bPillarMat.side = THREE.DoubleSide;
  for (const side of [-1, 1]) {
    const map = (z: number, y: number, offset: number): Position => [side * (sideWidth(z, y) + offset), y, z];
    const frame = new THREE.ShapeGeometry(outline, 6);
    const attr = frame.getAttribute("position");
    for (let i = 0; i < attr.count; i++) attr.setXYZ(i, ...map(attr.getX(i), attr.getY(i), 0));
    if (side > 0) {
      const index = frame.getIndex()!;
      for (let i = 0; i < index.count; i += 3) {
        const a = index.getX(i);
        index.setX(i, index.getX(i + 1));
        index.setX(i + 1, a);
      }
    }
    frame.computeVertexNormals();
    part(group, frame, g.pillarMat);

    for (const pane of panes) {
      part(
        group,
        glazing(pane, (z, y, bow) => map(z, y, -0.004 + bow), 0.01),
        m.glass,
      );
      const edge = pane.getPoints(3).map(({ x, y }) => map(x, y, -0.001));
      for (let i = 1; i < edge.length; i++) rod(group, m.black, edge[i - 1], edge[i], 0.006, 5);
    }
    // Black appliqués across the two door window frames.
    for (const [bottomZ, upperZ, width] of [
      [g.zB + 0.018, g.zB - 0.004, 0.073],
      ...(g.zC === undefined ? [] : [[g.zC - 0.102, g.zC - 0.025, 0.052]]),
    ]) {
      part(
        group,
        curvedGlassQuad(
          map(bottomZ - width / 2, sill - 0.01, 0.003),
          map(bottomZ + width / 2, sill - 0.01, 0.003),
          map(upperZ + width / 2, rail + 0.01, 0.003),
          map(upperZ - width / 2, rail + 0.01, 0.003),
          [side, 0, 0],
          0.002,
          1,
          2,
        ),
        g.bPillarMat,
      );
    }
  }

  // A body-coloured header and a narrow rubber surround meet the glass on all four edges.
  for (const front of [true, false]) {
    const direction = front ? 1 : -1;
    const bottomZ = front ? g.zFrontBelt : g.zRearBelt;
    const topZ = front ? g.zFrontRoof : g.zRearRoof;
    const bottomW = front ? fBeltW : rBeltW;
    const topW = front ? fRoofW : rRoofW;
    const map = (u: number, v: number): Position => [
      u * THREE.MathUtils.lerp(bottomW, topW, v),
      THREE.MathUtils.lerp(belt - 0.02, top + 0.008, v),
      THREE.MathUtils.lerp(bottomZ, topZ, v) + direction * (1 - u * u) * 0.012,
    ];
    const strip = (u0: number, u1: number, v0: number, v1: number, material: THREE.MeshStandardMaterial, bow = 0) => {
      const left = direction * u0;
      const right = direction * u1;
      part(
        group,
        curvedGlassQuad(map(left, v0), map(right, v0), map(right, v1), map(left, v1), [0, 0.36, direction], bow, 8, 3),
        material,
      );
    };
    strip(-1, -0.951, 0, 1, g.pillarMat);
    strip(0.951, 1, 0, 1, g.pillarMat);
    strip(-0.951, 0.951, 0, 0.045, m.black);
    strip(-0.951, 0.951, 0.952, 1, g.roofMat);
    strip(-0.951, 0.951, 0.045, 0.952, m.glass, 0.022);
    const wipers = front
      ? [
          [-0.67, 0.04],
          [0.1, 0.78],
        ]
      : [[-0.1, 0.54]];
    for (const [pivot, tip] of wipers) {
      const p = (u: number, v: number): Position => {
        const [x, y, z] = map(u, v);
        return [x, y + 0.006, z + direction * 0.01];
      };
      rod(group, m.black, p(pivot, 0.012), p((pivot + tip) / 2, 0.092), 0.006, 6);
      rod(group, m.black, p(pivot + 0.06, 0.082), p(tip, 0.11), 0.008, 6);
    }
  }
}

export function addSideSteps(group: THREE.Group, m: BaseFinishes, xOut: number, y: number, zMin: number, zMax: number) {
  const len = zMax - zMin;
  const zMid = (zMin + zMax) * 0.5;
  for (const s of [-1, 1]) {
    box(group, m.silver, [0.14, 0.032, len], [s * xOut, y, zMid], 0.01);
    box(group, m.trim, [0.09, 0.012, len - 0.14], [s * (xOut + 0.01), y + 0.018, zMid], 0.004);
    for (const z of [zMin + 0.22, zMax - 0.22]) {
      rod(group, m.black, [s * (xOut - 0.22), y + 0.08, z], [s * xOut, y, z], 0.022);
    }
  }
}

export function addSideMirrors(
  group: THREE.Group,
  capMat: THREE.MeshStandardMaterial,
  stemMat: THREE.MeshStandardMaterial,
  m: BaseFinishes,
  beltX: number,
  y: number,
  z: number,
) {
  for (const s of [-1, 1]) {
    rod(group, stemMat, [s * (beltX - 0.02), y - 0.02, z + 0.03], [s * (beltX + 0.09), y + 0.02, z - 0.01], 0.018);
    const housing = new THREE.Group();
    housing.position.set(s * (beltX + 0.135), y + 0.042, z - 0.02);
    housing.rotation.y = -s * 0.16;
    group.add(housing);
    const outline: Point[] = [
      [-0.082, -0.021],
      [-0.068, 0.029],
      [-0.033, 0.048],
      [0.049, 0.043],
      [0.083, 0.02],
      [0.087, -0.015],
      [0.058, -0.039],
      [-0.048, -0.037],
    ];
    const shape = (scale: number) =>
      roundedPath(
        outline.map(([x, y]) => [s * x * scale, y * scale]),
        0.012,
      );
    part(housing, extrude(shape(0.97), 0.047, 0.014, 3), capMat, [0, 0, -0.02]);
    part(housing, extrude(shape(1), 0.011, 0.004), m.black, [0, 0, -0.035]);
    part(housing, extrude(shape(0.86), 0.002, 0.002), m.chrome, [0, 0, -0.038]);
    rod(housing, m.clearLens, [s * 0.01, 0.002, 0.042], [s * 0.071, 0.003, 0.036], 0.004, 6);
  }
}
