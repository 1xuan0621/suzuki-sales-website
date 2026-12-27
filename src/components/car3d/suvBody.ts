import * as THREE from "three";
import {
  addPlates,
  addSuzukiBadge,
  batchParts,
  box,
  disk,
  extrude,
  loftShell,
  part,
  ring,
  rod,
  roundedPath,
  surfaceOfRevolution,
  type BaseFinishes,
  type Point,
  type Position,
} from "./primitives";
import { addCabinInterior, addHollowGreenhouse, addSideMirrors, type CarModelHandle } from "./modelParts";

type Mat = THREE.MeshStandardMaterial;
type Surface = (u: number, v: number) => Position;
export type End = 1 | -1;

export interface SuvDesign {
  name: "VITARA" | "S-CROSS";
  length: number;
  width: number;
  wheelbase: number;
  axleMid: number;
  roofY: number;
  beltY: number;
  hoodY: number;
  roofFront: number;
  roofRear: number;
  screenFront: number;
  screenRear: number;
  frontSweep: number;
  rearSweep: number;
  archPower: number;
}

function surface(group: THREE.Group, mat: Mat, rows: number, cols: number, point: Surface, facing: Position) {
  const positions: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) positions.push(...point(i / rows, j / cols));
  }
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * (cols + 1) + j,
        b = a + cols + 1,
        c = b + 1,
        d = a + 1;
      indices.push(a, b, c, a, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const normal = new THREE.Vector3().fromBufferAttribute(
    g.getAttribute("normal"),
    Math.floor(rows / 2) * (cols + 1) + Math.floor(cols / 2),
  );
  if (normal.dot(new THREE.Vector3(...facing)) < 0) {
    for (let i = 0; i < indices.length; i += 3) [indices[i], indices[i + 2]] = [indices[i + 2], indices[i]];
    g.setIndex(indices);
    g.computeVertexNormals();
  }
  part(group, g, mat);
}

export function polyline(group: THREE.Group, mat: Mat, points: Position[], radius: number, sides = 6) {
  for (let i = 1; i < points.length; i++) rod(group, mat, points[i - 1], points[i], radius, sides);
}

// Triangulate in the design plane, then bend the triangles onto the actual bumper or door.
// Subdivision keeps long chrome strips and clear lenses seated on the corner radius.
function panel(
  group: THREE.Group,
  mat: Mat,
  outline: Point[],
  map: Surface,
  facing: Position,
  rounding = 0.012,
) {
  const boundary = roundedPath(outline, rounding).getPoints(3);
  if (boundary[0].equals(boundary[boundary.length - 1])) boundary.pop();
  const tris = THREE.ShapeUtils.triangulateShape(boundary, []);
  const positions: number[] = [],
    normals: number[] = [],
    indices: number[] = [];
  const expected = new THREE.Vector3(...facing);
  const vertexIds = new Map<THREE.Vector2, number>();
  const origin = new THREE.Vector3(), du = new THREE.Vector3(), dv = new THREE.Vector3();
  function vertex(p: THREE.Vector2) {
    const cached = vertexIds.get(p);
    if (cached !== undefined) return cached;
    const index = positions.length / 3;
    vertexIds.set(p, index);
    origin.set(...map(p.x, p.y));
    du.set(...map(p.x + 0.0001, p.y)).sub(origin);
    dv.set(...map(p.x, p.y + 0.0001)).sub(origin);
    const n = du.cross(dv).normalize();
    if (n.dot(expected) < 0) n.negate();
    positions.push(origin.x, origin.y, origin.z);
    normals.push(n.x, n.y, n.z);
    return index;
  }
  function triangle(a: THREE.Vector2, b: THREE.Vector2, c: THREE.Vector2, depth: number) {
    if (depth < 3 && Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) > 0.11) {
      const ab = a.clone().lerp(b, 0.5),
        bc = b.clone().lerp(c, 0.5),
        ca = c.clone().lerp(a, 0.5);
      triangle(a, ab, ca, depth + 1);
      triangle(ab, b, bc, depth + 1);
      triangle(ca, bc, c, depth + 1);
      triangle(ab, bc, ca, depth + 1);
      return;
    }
    const ia = vertex(a), ib = vertex(b), ic = vertex(c);
    origin.fromArray(positions, ia * 3);
    du.fromArray(positions, ib * 3).sub(origin);
    dv.fromArray(positions, ic * 3).sub(origin);
    if (du.cross(dv).dot(expected) > 0) indices.push(ia, ib, ic);
    else indices.push(ia, ic, ib);
  }
  for (const [a, b, c] of tris) triangle(boundary[a], boundary[b], boundary[c], 0);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  part(group, geo, mat);
}

const lerp = THREE.MathUtils.lerp;
const clamp = THREE.MathUtils.clamp;
const radius = 0.334;
const archWidth = 0.375;

export function createSuvBody(group: THREE.Group, m: BaseFinishes, d: SuvDesign) {
  const vitara = d.name === "VITARA";
  const half = d.length / 2;
  const axleOffsets = [d.axleMid - d.wheelbase / 2, d.axleMid + d.wheelbase / 2];
  const width = d.width / 2;
  const archTrim = vitara ? 0.047 : 0.083;
  function wheelArch(z: number, outer = false) {
    const width = archWidth + (outer ? archTrim : 0);
    const skirt = outer ? 0.047 : 0;
    const t = Math.min(...axleOffsets.map((a) => Math.abs(z - a))) / width;
    const curve = t < 1 ? Math.pow(1 - t ** d.archPower, 1 / d.archPower) : 0;
    return radius + skirt + (0.37 + (outer ? archTrim : 0) - skirt) * curve;
  }
  function shoulder(z: number) {
    return (
      d.beltY -
      (d.beltY - d.hoodY) * THREE.MathUtils.smoothstep(z, d.screenFront - 0.06, half) +
      0.018 * THREE.MathUtils.smoothstep(-z, 0.5, half - 0.25)
    );
  }
  function sideWidth(z: number, y: number) {
    const overWheel = Math.max(...axleOffsets.map((a) => Math.exp(-((z - a) ** 2) / 0.2)));
    const t = clamp((y - radius) / (shoulder(z) - radius), 0, 1);
    // The front/rear quarter panels bulge over the tires; the lower doors turn back under the rocker.
    const shoulderRidge = Math.exp(-(((t - 0.81) / 0.13) ** 2));
    const doorWaist = vitara
      ? 0.478 + 0.267 * THREE.MathUtils.smoothstep(-z, 0.35, 1.17)
      : 0.474 + 0.065 * THREE.MathUtils.smoothstep(-z, -0.4, 1.3);
    const creaseDistance = y - doorWaist;
    const doorScallop =
      0.024 * Math.tanh(creaseDistance / 0.022) * Math.exp(-((creaseDistance / 0.085) ** 2)) -
      0.011 * Math.exp(-(((creaseDistance - 0.1) / 0.09) ** 2));
    const corner = THREE.MathUtils.smoothstep(Math.abs(z), half - 0.38, half);
    return (
      width -
      0.037 -
      0.054 * (1 - t) ** 2 -
      0.045 * t ** 5 +
      0.027 * overWheel +
      0.023 * shoulderRidge +
      doorScallop * (1 - overWheel) -
      0.016 * corner
    );
  }
  function sweep(x: number, z: number, y: number) {
    const endInfluence = THREE.MathUtils.smoothstep(Math.abs(z), half - 0.48, half);
    const rearRake = 0.06 * THREE.MathUtils.smoothstep(y, 0.48, 0.99);
    const bumperLip = 0.038 * (1 - THREE.MathUtils.smoothstep(y, 0.29, 0.45));
    const noseRecess = 0.035 * THREE.MathUtils.smoothstep(y, 0.73, 0.96);
    const pocketWidth = vitara ? 0.423 : 0.462;
    const platePocket =
      0.062 *
      (1 - THREE.MathUtils.smoothstep(Math.abs(x), pocketWidth - 0.07, pocketWidth)) *
      (1 - THREE.MathUtils.smoothstep(Math.abs(y - 0.667), 0.094, 0.152));
    const rake = z < 0 ? rearRake + platePocket + bumperLip : noseRecess + bumperLip;
    return (
      z -
      Math.sign(z) * rake * endInfluence -
      Math.sign(z) *
        (z > 0 ? d.frontSweep : d.rearSweep) *
        THREE.MathUtils.smoothstep(Math.abs(z), half - 0.79, half) *
        (Math.abs(x) / width) ** 3.8
    );
  }
  function sideAt(s: number, z: number, y: number, offset = 0): Position {
    const x = sideWidth(z, y);
    return [s * (x + offset), y, sweep(x, z, y)];
  }
  function frontAt(end: End, x: number, y: number, inset = 0): Position {
    return [x, y, sweep(x, end * half, y) + end * inset];
  }
  function endPanel(
    target: THREE.Group,
    end: End,
    mat: Mat,
    points: Point[],
    inset = 0.008,
    rounding = 0.012,
  ) {
    panel(
      target,
      mat,
      points,
      (x, y) => {
        // Bring wraparound lamp tips onto the tapered fender, across all heights of the lens.
        const widthAtY = sideWidth(end * half, y);
        const edgeAmount = clamp((Math.abs(x) - 0.74) / 0.105, 0, 1);
        const mappedX = x + Math.sign(x) * edgeAmount * (widthAtY - 0.845);
        const result = frontAt(end, mappedX, y, inset * (1 - 0.93 * edgeAmount));
        result[0] += Math.sign(x) * inset * edgeAmount * 0.58;
        return result;
      },
      [0, 0, end],
      rounding,
    );
  }
  function face(end: End, mat: Mat, points: Point[], inset = 0.008, rounding = 0.012) {
    endPanel(group, end, mat, points, inset, rounding);
  }
  function symmetricFace(end: End, mat: Mat, points: Point[], inset = 0.008, rounding = 0.012) {
    for (const s of [-1, 1])
      face(
        end,
        mat,
        points.map(([x, y]) => [s * x, y]),
        inset,
        rounding,
      );
  }
  function sidePanel(s: number, mat: Mat, points: Point[], offset = 0.004) {
    panel(group, mat, points, (z, y) => sideAt(s, z, y, offset), [s, 0, 0]);
  }
  function topY(z: number, t: number) {
    const hood = THREE.MathUtils.smoothstep(z, d.screenFront - 0.14, d.screenFront + 0.12);
    const travel = THREE.MathUtils.smoothstep(z, d.screenFront, half);
    const rib = vitara ? 0.82 - 0.12 * travel : 0.84 - 0.24 * travel;
    const crease =
      0.024 * Math.exp(-(((t - rib) / 0.087) ** 2)) - 0.012 * Math.exp(-(((t - rib + 0.11) / 0.085) ** 2));
    return shoulder(z) + 0.039 * (1 - t * t) + 0.013 * Math.exp(-(((t - 0.74) / 0.14) ** 2)) + hood * crease;
  }
  function topAt(z: number, t: number): Position {
    const x = t * sideWidth(z, shoulder(z));
    const y = topY(z, Math.abs(t));
    return [x, y, sweep(x, z, y)];
  }
  // Insert arch ends explicitly. Equal-length samples alone flatten the vertical ends of a wheel opening.
  const stations = new Set<number>(Array.from({ length: 65 }, (_, i) => lerp(-half, half, i / 64)));
  for (const axle of axleOffsets) {
    for (const r of [archWidth, archWidth + archTrim]) {
      for (let i = 0; i <= 24; i++) stations.add(axle + r * Math.cos((i * Math.PI) / 24));
    }
  }
  const zz = [...stations].sort((a, b) => a - b);
  function station(t: number) {
    return zz[Math.round(t * (zz.length - 1))];
  }

  for (const s of [-1, 1]) {
    surface(
      group,
      m.paint,
      zz.length - 1,
      28,
      (u, v) => {
        const z = station(u),
          y = lerp(wheelArch(z, true) - 0.001, shoulder(z), v);
        return sideAt(s, z, y);
      },
      [s, 0, 0],
    );
    surface(
      group,
      m.trim,
      zz.length - 1,
      4,
      (u, v) => {
        const z = station(u),
          lower = wheelArch(z),
          y = lerp(lower, wheelArch(z, true), v);
        return sideAt(s, z, y, 0.004 + 0.01 * Math.sin(Math.PI * v));
      },
      [s, 0, 0],
    );
    surface(
      group,
      m.black,
      zz.length - 1,
      1,
      (u, v) => {
        const z = station(u),
          y = wheelArch(z);
        const p = sideAt(s, z, y);
        p[0] -= s * v * 0.2;
        return p;
      },
      [0, -1, 0],
    );
    // Close the rocker between axles and continue the painted bumpers down to their lower lips.
    const first = axleOffsets[0],
      last = axleOffsets[1];
    for (const [start, end] of [
      [-half, first - archWidth],
      [first + archWidth, last - archWidth],
      [last + archWidth, half],
    ]) {
      surface(
        group,
        m.trim,
        20,
        3,
        (u, v) => {
          const z = lerp(start, end, u);
          const y = lerp(
            0.269 + 0.012 * THREE.MathUtils.smoothstep(Math.abs(z), half - 0.4, half),
            radius + 0.004,
            v,
          );
          return sideAt(s, z, y, -0.008 * (1 - v));
        },
        [s, 0, 0],
      );
    }
    // A recessed inner wall exactly follows the opening, including the rectangular S-CROSS corners.
    for (const axle of axleOffsets) {
      surface(
        group,
        m.black,
        48,
        1,
        (u, v) => {
          const z = axle + archWidth * Math.cos(u * Math.PI);
          return [s * 0.601, lerp(radius - 0.007, wheelArch(z) + 0.003, v), sweep(0.7, z, radius)];
        },
        [s, 0, 0],
      );
    }
    // Fender shutline underneath the clamshell hood and shut lines of both opening doors.
    for (const seam of [
      [
        [d.screenFront, shoulder(d.screenFront) - 0.012],
        [d.screenFront + 0.03, 0.92],
        [d.screenFront + 0.08, 0.76],
        [d.screenFront - 0.025, 0.41],
      ],
      [
        [-0.11, d.beltY],
        [-0.12, 0.92],
        [-0.105, 0.79],
        [-0.075, 0.55],
        [-0.105, 0.387],
      ],
      [
        [-1.3, d.beltY + 0.01],
        [-1.38, 0.95],
        [-1.37, 0.85],
        [-1.28, 0.79],
        [-1.11, 0.735],
        [-0.97, 0.65],
        [-0.9, 0.52],
        [-0.87, 0.407],
      ],
    ] as Point[][])
      polyline(
        group,
        m.trim,
        seam.map(([z, y]) => sideAt(s, z, y, 0.002)),
        0.0034,
      );
    const handles = [-0.02, -1.02];
    for (const z of handles) {
      const y = d.beltY - 0.115 + (z < -0.5 ? 0.014 : 0);
      sidePanel(
        s,
        m.trim,
        [
          [z - 0.085, y],
          [z - 0.058, y - 0.018],
          [z + 0.055, y - 0.017],
          [z + 0.081, y],
          [z + 0.06, y + 0.012],
          [z - 0.065, y + 0.012],
        ],
        0.0045,
      );
      box(group, m.paint, [0.035, 0.024, 0.142], sideAt(s, z, y + 0.007, 0.014), 0.011);
    }
    if (s === -1) {
      const z = -1.39,
        y = 0.9;
      const fuelDoor: Position[] = Array.from({ length: 29 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 28;
        return sideAt(s, z + 0.078 * Math.cos(a), y + 0.069 * Math.sin(a), 0.003);
      });
      polyline(group, m.trim, fuelDoor, 0.0028);
    }
  }
  surface(group, m.paint, zz.length - 1, 30, (u, v) => topAt(station(u), 2 * v - 1), [0, 1, 0]);
  for (const end of [1, -1] as const) {
    const z = end * half;
    surface(
      group,
      m.paint,
      56,
      28,
      (u, v) => {
        const t = 2 * u - 1,
          y = lerp(radius, topY(z, Math.abs(t)), v);
        return frontAt(end, t * sideWidth(z, y), y);
      },
      [0, 0, end],
    );
    surface(
      group,
      m.trim,
      48,
      4,
      (u, v) => {
        const t = 2 * u - 1,
          y = lerp(0.263 + 0.025 * Math.abs(t), radius + 0.014, v);
        return frontAt(end, t * sideWidth(z, y), y, 0.002);
      },
      [0, 0, end],
    );
  }
  for (const s of [-1, 1]) {
    const hoodLine: Position[] = Array.from({ length: 21 }, (_, i) => {
      const t = i / 20;
      const p = topAt(lerp(d.screenFront + 0.01, half - 0.015, t), s * (0.89 + 0.022 * t));
      p[1] += 0.002;
      return p;
    });
    polyline(group, m.trim, hoodLine, 0.0042);
  }
  box(group, m.black, [1.21, 0.08, 3.35], [0, 0.244, -0.04], 0.036);
  const roofWidth = vitara ? 0.664 : 0.653;
  addHollowGreenhouse(group, m, {
    beltY: d.beltY + 0.025,
    roofY: d.roofY,
    beltW: 0.806,
    roofW: roofWidth,
    frontBeltW: 0.79,
    rearBeltW: 0.777,
    frontRoofW: roofWidth - 0.026,
    rearRoofW: roofWidth - 0.023,
    zFrontBelt: d.screenFront,
    zFrontRoof: d.roofFront,
    zRearRoof: d.roofRear,
    zRearBelt: d.screenRear,
    zB: -0.14,
    zC: -1.12,
    pillarMat: m.roofPaint,
    bPillarMat: m.glossBlack,
    roofMat: m.roofPaint,
  });
  addCabinInterior(group, m, {
    dashZ: d.screenFront - 0.23,
    dashY: d.beltY - 0.055,
    floorY: 0.42,
    seatZ: [-0.1, -1.0],
    seatY: 1.06,
  });
  addSideMirrors(group, m.roofPaint, m.black, m, 0.805, d.beltY + 0.025, d.screenFront - 0.19);
  // Rear spoiler sits over the rear screen. The third brake light faces following traffic.
  box(group, m.roofPaint, [1.27, 0.044, 0.125], [0, d.roofY - 0.004, d.roofRear - 0.045], 0.018);
  box(group, m.tailLed, [0.32, 0.013, 0.012], [0, d.roofY - 0.009, d.roofRear - 0.11], 0.005);
  for (const s of [-1, 1]) {
    const railY = d.roofY + 0.065;
    // Bonded rail ends taper into the roof; the upper blade bridges the foot pockets.
    const railLength = d.roofFront - d.roofRear;
    const sections = [
      [0.008, 0.011, -0.058, -0.049],
      [0.045, 0.024, -0.048, -0.02],
      [0.125, 0.028, -0.016, 0.006],
      [0.36, 0.029, -0.01, 0.012],
      [0.61, 0.029, -0.009, 0.013],
      [0.82, 0.029, -0.012, 0.008],
      [0.93, 0.027, -0.032, -0.006],
      [0.985, 0.015, -0.054, -0.045],
    ];
    part(
      group,
      loftShell(
        sections.map(([t, w, low, high]) => ({
          z: d.roofRear + t * railLength,
          profile: [
            [0, railY + low],
            [w * 0.8, railY + low],
            [w, railY + (low + high) * 0.5],
            [w * 0.71, railY + high - 0.002],
            [0, railY + high],
          ],
        })),
      ),
      vitara ? m.alloyDark : m.silver,
      [s * 0.578, 0, 0],
    );
    for (const z of [d.roofRear + 0.15, d.roofFront - 0.15]) {
      box(group, m.trim, [0.05, 0.023, 0.175], [s * 0.578, railY - 0.044, z], 0.009);
    }
  }
  rod(group, m.black, [0, d.roofY + 0.024, d.roofRear + 0.21], [0, d.roofY + 0.17, d.roofRear + 0.08], 0.006);
  // Both cars use 215/55 R17, but the machined face patterns are different.
  const wheel = new THREE.Group(),
    w = 0.1075,
    rim = 0.216;
  part(
    wheel,
    surfaceOfRevolution(
      [
        [rim - 0.006, -w],
        [radius - 0.026, -w],
        [radius, -w + 0.031],
        [radius, w - 0.03],
        [radius - 0.022, w - 0.005],
        [rim + 0.019, w],
        [rim - 0.003, w - 0.012],
      ],
      48,
    ),
    m.tire,
  );
  disk(wheel, m.black, rim * 0.98, 0.05, [0, 0, 0.028], 36);
  disk(wheel, m.brakeDisc, rim * 0.8, 0.012, [0, 0, 0.043], 32);
  ring(wheel, m.alloy, rim, 0.007, [0, 0, 0.093]);
  ring(wheel, m.trim, rim + 0.023, 0.0017, [0, 0, w]);
  const dark: Point[] = [
    [-0.027, 0.035],
    [0.038, 0.029],
    [0.117, 0.166],
    [0.09, 0.194],
    [0.033, 0.209],
    [-0.022, 0.166],
  ];
  const bright: Point[] = vitara
    ? [
        [-0.025, 0.038],
        [0.003, 0.037],
        [0.108, 0.176],
        [0.067, 0.203],
        [0.01, 0.194],
        [0.043, 0.173],
      ]
    : [
        [-0.034, 0.036],
        [0.011, 0.033],
        [0.075, 0.194],
        [0.035, 0.208],
        [0.009, 0.198],
      ];
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5;
    for (const [outline, mat, depth] of [
      [dark, m.alloyDark, 0.068],
      [bright, m.alloy, 0.086],
    ] as const) {
      const spoke = part(wheel, extrude(roundedPath(outline, 0.005), 0.007, 0.001), mat, [0, 0, depth]);
      spoke.rotation.z = a;
    }
    if (!vitara) {
      const returnFace: Point[] = [
        [-0.026, 0.065],
        [-0.018, 0.052],
        [-0.032, 0.153],
        [-0.052, 0.207],
        [-0.087, 0.194],
        [-0.061, 0.152],
      ];
      const companion = part(
        wheel,
        extrude(roundedPath(returnFace, 0.005), 0.006, 0.001),
        m.silver,
        [0, 0, 0.081],
      );
      companion.rotation.z = a;
    }
    const r = 0.045;
    disk(wheel, m.chrome, 0.007, 0.012, [r * Math.sin(a), r * Math.cos(a), 0.1], 6);
  }
  disk(wheel, m.alloyDark, 0.061, 0.018, [0, 0, 0.083]);
  disk(wheel, m.silver, 0.023, 0.007, [0, 0, 0.096]);
  for (const z of axleOffsets)
    for (const s of [-1, 1]) {
      const copy = wheel.clone();
      copy.position.set(s * (z > 0 ? 0.7675 : 0.7525), radius, z);
      copy.rotation.y = (s * Math.PI) / 2;
      group.add(copy);
    }

  function tailgateLettering() {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.shadowColor = "#1b242b";
    ctx.shadowOffsetY = 3;
    ctx.shadowBlur = 1;
    ctx.fillStyle = "#d6dce1";
    ctx.font = "italic 700 49px Arial";
    ctx.textBaseline = "top";
    ctx.fillText(d.name, 3, 2, 245);
    if (!vitara) {
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.fillStyle = "#27659c";
      ctx.fillRect(112, 59, 129, 27);
      ctx.font = "italic 700 23px Arial";
      ctx.fillStyle = "#e5edf1";
      ctx.fillText("HYBRID", 118, 61, 116);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const badge = new THREE.MeshStandardMaterial({
      map: texture,
      metalness: 0.44,
      roughness: 0.28,
      transparent: true,
      alphaTest: 0.18,
      depthWrite: false,
    });
    const geo = new THREE.PlaneGeometry(1, 1, 5, 2),
      positions = geo.getAttribute("position");
    for (let i = 0; i < positions.count; i++) {
      const x = 0.526 - positions.getX(i) * 0.166;
      const y = 0.695 + positions.getY(i) * 0.062;
      positions.setXYZ(i, ...frontAt(-1, x, y, 0.006));
    }
    geo.computeVertexNormals();
    part(group, geo, badge);
  }
  function badges(plateFrontY: number, plateRearY: number, logoFrontY: number, logoRearY: number) {
    tailgateLettering();
    addPlates(group, d.name, frontAt(1, 0, plateFrontY, 0.023), frontAt(-1, 0, plateRearY, 0.023));
    addSuzukiBadge(group, m.chrome, frontAt(1, 0, logoFrontY, 0.026), 0.105);
    addSuzukiBadge(group, m.chrome, frontAt(-1, 0, logoRearY, 0.022), 0.084, true);
  }
  return { face, symmetricFace, frontAt, endPanel, sidePanel, badges };
}

export function assembleSuv(
  name: string,
  source: THREE.Group,
  m: BaseFinishes,
  options: Record<string, THREE.Group>,
  select: (id: string, chosen: ReadonlySet<string>) => boolean = (id, chosen) => chosen.has(id),
): CarModelHandle {
  const model = new THREE.Group();
  model.name = name;
  model.add(batchParts(source, name + " body"), ...Object.values(options));
  return {
    model,
    configure(paint, chosen) {
      m.paint.color.set(paint.hex);
      m.roofPaint.color.set(paint.secondaryHex ?? paint.hex);
      for (const [id, g] of Object.entries(options)) g.visible = select(id, chosen);
    },
  };
}

export function crossBars(g: THREE.Group, m: BaseFinishes, railY: number) {
  for (const z of [-1.1, -0.12]) {
    for (const s of [-1, 1]) {
      box(g, m.trim, [0.088, 0.085, 0.1], [s * 0.578, railY + 0.018, z], 0.016);
      box(g, m.black, [0.045, 0.035, 0.058], [s * 0.636, railY + 0.05, z], 0.013);
    }
    box(g, m.silver, [1.25, 0.037, 0.071], [0, railY + 0.057, z], 0.015);
    box(g, m.trim, [1.21, 0.009, 0.027], [0, railY + 0.075, z], 0.004);
  }
}

export function roofPod(g: THREE.Group, m: BaseFinishes, railY: number) {
  const bottom = railY + 0.075,
    mid = -0.6;
  const slices = [
    [-0.87, 0.07, 0.11],
    [-0.78, 0.23, 0.18],
    [-0.6, 0.347, 0.254],
    [-0.32, 0.38, 0.285],
    [0.17, 0.38, 0.277],
    [0.5, 0.351, 0.232],
    [0.74, 0.279, 0.154],
    [0.91, 0.105, 0.086],
  ];
  part(
    g,
    loftShell(
      slices.map(([z, w]) => ({
        z: z + mid,
        profile: [
          [0, bottom + 0.01],
          [w * 0.85, bottom + 0.021],
          [w, bottom + 0.064],
          [w * 0.74, bottom + 0.078],
          [0, bottom + 0.078],
        ],
      })),
    ),
    m.trim,
  );
  part(
    g,
    loftShell(
      slices.map(([z, w, h]) => ({
        z: z + mid,
        profile: [
          [0, bottom + 0.069],
          [w * 0.955, bottom + 0.066],
          [w, bottom + 0.076],
          [w * 0.89, bottom + h * 0.8],
          [w * 0.57, bottom + h * 0.97],
          [0, bottom + h],
        ],
      })),
    ),
    m.glossBlack,
  );
  for (const z of [-1.1, -0.12])
    for (const s of [-1, 1]) box(g, m.black, [0.12, 0.035, 0.08], [s * 0.22, bottom, z], 0.01);
}

export function runningBoards(g: THREE.Group, m: BaseFinishes, start: number, end: number) {
  for (const s of [-1, 1]) {
    const mid = (start + end) / 2;
    box(g, m.black, [0.13, 0.05, end - start], [s * 0.867, 0.263, mid], 0.022);
    box(g, m.silver, [0.028, 0.039, end - start - 0.05], [s * 0.927, 0.264, mid], 0.012);
    for (let i = 0; i < 16; i++)
      box(g, m.trim, [0.095, 0.011, 0.02], [s * 0.86, 0.29, lerp(start + 0.09, end - 0.09, i / 15)], 0.004);
    for (const z of [start + 0.22, end - 0.22])
      box(g, m.black, [0.24, 0.045, 0.075], [s * 0.766, 0.253, z], 0.009);
  }
}
