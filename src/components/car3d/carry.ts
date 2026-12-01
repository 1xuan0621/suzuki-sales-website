import * as THREE from "three";
import {
  addPlates,
  addSuzukiBadge,
  baseMaterials,
  batchParts,
  box,
  disk,
  extrude,
  finish,
  glazing,
  part,
  ring,
  rod,
  roundedPath,
  surfaceOfRevolution,
  type BaseFinishes,
  type Point,
  type Position,
} from "./primitives";
import { buildOption, type CarModelHandle } from "./modelParts";

// Taiwan-market CARRY. Metres, front towards +Z. Dimensions and orthographic views:
// https://www.taiwansuzuki.com.tw/uploads/car_list/169336257999.pdf
const frontAxle = 0.995;
const rearAxle = frontAxle - 2.205;
const tireRadius = 0.297;
const deckY = 0.75;
const gateHeight = 0.29;
const bedFront = 0.475;
const bedRear = bedFront - 2.565;
const bedCenter = (bedFront + bedRear) / 2;
const lerp = THREE.MathUtils.lerp;
type Material = THREE.MeshStandardMaterial;
type Mapping = (u: number, v: number) => Position;

// Sample thin sheet-metal surfaces. Shared vertices keep reflections continuous around the nose.
function sheet(
  group: THREE.Group,
  material: Material,
  cols: number,
  rows: number,
  point: Mapping,
  reverse = false,
) {
  const vertices: number[] = [],
    indices: number[] = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      vertices.push(...point(i / cols, j / rows));
      if (i === cols || j === rows) continue;
      const a = j * (cols + 1) + i,
        b = a + 1,
        d = a + cols + 1,
        c = d + 1;
      indices.push(...(reverse ? [a, c, b, a, d, c] : [a, b, c, a, c, d]));
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return part(group, geo, material);
}

function contour(
  group: THREE.Group,
  material: Material,
  outline: Point[],
  map: Mapping,
  inset?: Point[],
  radius = 0.04,
) {
  const shape = roundedPath(outline, radius);
  if (inset) shape.holes.push(new THREE.Path(roundedPath(inset, radius).getPoints(6)));
  const geo = new THREE.ShapeGeometry(shape, 6);
  const positions = geo.getAttribute("position");
  for (let i = 0; i < positions.count; i++) {
    const [x, y, z] = map(positions.getX(i), positions.getY(i));
    positions.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return part(group, geo, material);
}

function pipe(group: THREE.Group, material: Material, points: Position[], radius: number, segments = 8) {
  for (let i = 1; i < points.length; i++) rod(group, material, points[i - 1], points[i], radius, segments);
}

function noseCenter(y: number) {
  if (y < 0.47) return lerp(2.048, 2.081, (y - 0.38) / 0.09);
  if (y < 0.73) return lerp(2.081, 2.093, (y - 0.47) / 0.26);
  if (y < 0.95) return 2.085 - (y - 0.73) * 0.09;
  return 2.065 - (y - 0.95) * 0.58;
}
function frontZ(x: number, y: number) {
  const q = Math.abs(x) / 0.82;
  return noseCenter(y) - 0.036 * q * q - 0.135 * q ** 8;
}
function faceBand(
  group: THREE.Group,
  mat: Material,
  left: number,
  right: number,
  lower: number,
  upper: number,
  offset: number,
  shoulder = 0,
) {
  sheet(group, mat, Math.max(4, Math.ceil((right - left) * 22)), 2, (u, v) => {
    const x = lerp(left, right, u);
    const y = lerp(lower, upper, v) + shoulder * Math.abs(x / 0.82);
    return [x, y, frontZ(x, y) + offset];
  });
}
function shoulderX(y: number) {
  return 0.82 - 0.082 * Math.max(0, (y - 1.17) / 0.67);
}
function windscreenZ(x: number, y: number) {
  return frontZ(x, 1.19) - (y - 1.19) * 0.89;
}

function addCab(group: THREE.Group, m: BaseFinishes) {
  // The bumper and upper cowl both return around the corner into the fender.
  for (const [bottom, top] of [
    [0.38, 0.47],
    [0.47, 0.72],
    [0.72, 0.737],
    [0.737, 0.948],
    [0.948, 0.965],
    [0.965, 1.19],
  ]) {
    faceBand(group, m.paint, -0.82, 0.82, bottom, top, 0);
  }
  sheet(
    group,
    m.black,
    16,
    1,
    (u, v) => {
      const x = lerp(-0.82, 0.82, u);
      return [x, 0.38 + v * 0.035, lerp(frontZ(x, 0.38), 1.37, v)];
    },
    true,
  );
  for (const s of [-1, 1]) {
    const archR = 0.366;
    const sillY = (z: number) =>
      Math.max(0.38, tireRadius + Math.sqrt(Math.max(0, archR ** 2 - (z - frontAxle) ** 2)));
    // Cut the wheel opening into the actual panel and turn its edge inward.
    sheet(
      group,
      m.paint,
      72,
      5,
      (u, v) => {
        const z = lerp(0.478, 1.49, u);
        const y0 = sillY(z);
        const y = lerp(y0, 1.19, v);
        return [s * 0.82, y, z];
      },
      s === 1,
    );
    for (const [lo, hi] of [
      [0.38, 0.47],
      [0.47, 0.72],
      [0.72, 0.737],
      [0.737, 0.948],
      [0.948, 0.965],
      [0.965, 1.19],
    ]) {
      sheet(
        group,
        m.paint,
        2,
        2,
        (u, v) => {
          const y = lerp(lo, hi, v);
          return [s * 0.82, y, lerp(1.49, frontZ(0.82, y), u)];
        },
        s === 1,
      );
    }
    sheet(
      group,
      m.paint,
      32,
      3,
      (u, v) => {
        const a = lerp(0.23, Math.PI - 0.23, u);
        const r = archR + v * 0.096;
        return [
          s * (0.821 + Math.sin(v * Math.PI) * 0.014),
          tireRadius + Math.sin(a) * r,
          frontAxle + Math.cos(a) * r,
        ];
      },
      s === -1,
    );
    sheet(
      group,
      m.black,
      24,
      1,
      (u, v) => {
        const a = Math.PI * u;
        return [s * lerp(0.6, 0.822, v), tireRadius + archR * Math.sin(a), frontAxle + archR * Math.cos(a)];
      },
      s === -1,
    );
    // A shallow stamped shoulder in the door, carried forward at headlamp height.
    sheet(
      group,
      m.paint,
      14,
      2,
      (u, v) => {
        const y = lerp(0.89, 0.949, v);
        return [s * (0.8205 + 0.012 * Math.sin(Math.PI * v)), y, lerp(0.49, frontZ(0.82, y), u)];
      },
      s === 1,
    );

    const sideMap: Mapping = (z, y) => [s * shoulderX(y), y, z];
    const outer: Point[] = [
      [0.475, 1.183],
      ...[1.183, 1.31, 1.49, 1.67, 1.845].map((y): Point => [windscreenZ(shoulderX(y), y), y]),
      [0.475, 1.845],
    ];
    const glass: Point[] = [
      [0.586, 1.278],
      [1.631, 1.175],
      [1.64, 1.26],
      [1.498, 1.47],
      [1.28, 1.725],
      [1.194, 1.763],
      [0.595, 1.766],
    ];
    const seal: Point[] = glass.map(([z, y]) => [1.1 + (z - 1.1) * 1.024, 1.47 + (y - 1.47) * 1.043]);
    const oriented = (p: Point[]) => (s === 1 ? p : [...p].reverse());
    // The contour mapping exchanges x and z; the painted frames are visible from both cabin and street.
    contour(group, m.paint, oriented(outer), sideMap, oriented(seal), 0.004);
    contour(group, m.black, oriented(seal), sideMap, oriented(glass), 0.045);
    part(
      group,
      glazing(roundedPath(glass, 0.04), (z, y, bow) => [s * (shoulderX(y) - 0.005 + bow), y, z], 0.008),
      m.glass,
    );
    pipe(
      group,
      m.trim,
      [
        [s * 0.825, 0.653, 0.49],
        [s * 0.825, 0.746, 0.507],
        [s * 0.825, 0.811, 0.52],
        [s * 0.825, 1.14, 0.52],
        [s * 0.79, 1.47, 0.528],
        [s * 0.752, 1.793, 0.535],
      ],
      0.0035,
      6,
    );
    // Door shuts turn down from the A-pillar and around the rear corner of the wheel arch.
    pipe(
      group,
      m.trim,
      [
        [s * 0.824, 1.18, 1.72],
        [s * 0.824, 1.08, 1.705],
        [s * 0.825, 0.954, 1.689],
        [s * 0.825, 0.863, 1.683],
        [s * 0.823, 0.467, 1.67],
        [s * 0.823, 0.394, 1.66],
      ],
      0.003,
      6,
    );
    pipe(
      group,
      m.trim,
      [
        [s * 0.825, 0.811, 0.52],
        [s * 0.825, 0.743, 0.542],
        [s * 0.825, 0.706, 0.583],
        [s * 0.824, 0.671, 0.62],
      ],
      0.0035,
      6,
    );
    const recess = box(group, m.black, [0.014, 0.048, 0.134], [s * 0.823, 1.091, 0.678], 0.017);
    recess.rotation.x = 0.035;
    box(group, m.trim, [0.026, 0.023, 0.111], [s * 0.834, 1.098, 0.676], 0.011);
    const key = disk(group, m.steel, 0.01, 0.006, [s * 0.827, 1.041, 0.639], 12);
    key.rotation.y = (s * Math.PI) / 2;
    // Mirrors sit above the beltline on a short black triangular sail.
    contour(
      group,
      m.trim,
      oriented([
        [1.45, 1.174],
        [1.638, 1.17],
        [1.592, 1.32],
      ]),
      (z, y) => [s * (shoulderX(y) + 0.004), y, z],
      undefined,
      0.012,
    );
    pipe(
      group,
      m.black,
      [
        [s * 0.813, 1.212, 1.538],
        [s * 0.886, 1.233, 1.54],
        [s * 0.92, 1.26, 1.55],
      ],
      0.018,
    );
    const mirror = new THREE.Group();
    mirror.position.set(s * 0.913, 1.317, 1.558);
    mirror.rotation.y = s * 0.16;
    box(mirror, m.trim, [0.119, 0.153, 0.082], [0, 0, 0], 0.024);
    box(mirror, m.silver, [0.099, 0.132, 0.008], [0, 0, -0.039], 0.003);
    group.add(mirror);
  }

  // Bodyside and fascia blend into a gently curved screen and painted header.
  function screen(u: number, v: number, layer: "paint" | "seal" | "glass"): Position {
    const q = 2 * u - 1,
      corner = Math.abs(q) ** 6;
    const base = layer === "paint" ? 1.186 : layer === "seal" ? 1.199 : 1.213;
    const top = layer === "paint" ? 1.847 : layer === "seal" ? 1.777 : 1.759;
    const y = lerp(base, top, v) + (layer === "paint" ? 0 : 0.025 * (1 - 2 * v) * corner);
    const width = layer === "paint" ? shoulderX(y) : lerp(0.75, 0.683, v) - (layer === "glass" ? 0.012 : 0);
    const x = q * width;
    const edge = layer === "paint" ? 0 : 0.01 * Math.sin(v * Math.PI) * (1 - q * q);
    return [x, y, windscreenZ(x, y) + edge];
  }
  for (const [outer, inner, mat] of [
    ["paint", "seal", m.paint],
    ["seal", "glass", m.black],
  ] as const) {
    for (const edge of ["top", "bottom", "left", "right"] as const) {
      sheet(group, mat, 30, 2, (u, v) => {
        const horizontal = edge === "top" || edge === "bottom";
        const a = horizontal ? u : edge === "right" ? 1 : 0,
          b = horizontal ? (edge === "top" ? 1 : 0) : u;
        const A = screen(a, b, outer),
          B = screen(a, b, inner);
        return [lerp(A[0], B[0], v), lerp(A[1], B[1], v), lerp(A[2], B[2], v)];
      });
    }
  }
  sheet(group, m.glass, 32, 10, (u, v) => screen(u, v, "glass"));
  // Shallow crown and four die-pressed roof channels.
  sheet(group, m.paint, 24, 12, (u, v) => {
    const x = (2 * u - 1) * shoulderX(1.845);
    const z = lerp(0.475, windscreenZ(x, 1.845), v);
    const crown = 0.043 * (1 - (x / 0.73) ** 4) * Math.sin(Math.PI * v);
    return [x, 1.845 + crown, z];
  });
  for (const x of [-0.47, -0.16, 0.16, 0.47]) {
    box(group, m.paint, [0.085, 0.016, 0.49], [x, 1.88, 0.806], 0.007);
  }

  // Cab's rear window has a separate steel guard, with open sightlines into the bed.
  const rearOuter: Point[] = [
    [-0.816, 0.76],
    [0.816, 0.76],
    [0.817, 1.18],
    [0.734, 1.837],
    [-0.734, 1.837],
    [-0.817, 1.18],
  ];
  const rearGlass: Point[] = [
    [-0.459, 1.326],
    [0.459, 1.326],
    [0.455, 1.693],
    [-0.455, 1.693],
  ];
  const rearSeal: Point[] = rearGlass.map(([x, y]) => [x * 1.045, 1.5 + (y - 1.5) * 1.09]);
  const back: Mapping = (x, y) => [x, y, 0.474 + 0.02 * (y - 1.18)];
  contour(group, m.paint, rearOuter, back, rearSeal, 0.069);
  contour(group, m.black, rearSeal, back, rearGlass, 0.06);
  part(
    group,
    glazing(roundedPath(rearGlass, 0.055), (x, y, bow) => [x, y, back(x, y)[2] - bow], 0.007),
    m.glass,
  );
  for (let i = -5; i <= 5; i++) {
    box(group, m.paint, [0.027, 0.246, 0.017], [i * 0.125, 1.142, 0.463], 0.008);
  }
  for (const x of [-0.68, -0.221, 0.221, 0.68]) {
    pipe(
      group,
      m.paint,
      [
        [x, 1.24, 0.444],
        [x, 1.748, 0.424],
        [x * 0.98, 1.869, 0.421],
      ],
      Math.abs(x) > 0.5 ? 0.019 : 0.013,
    );
  }
  rod(group, m.paint, [-0.681, 1.249, 0.44], [0.681, 1.249, 0.44], 0.018);
  rod(group, m.paint, [-0.677, 1.873, 0.422], [0.677, 1.873, 0.422], 0.019);
  for (const x of [-0.635, 0.635]) {
    pipe(
      group,
      m.paint,
      [
        [x - 0.022, 1.872, 0.421],
        [x - 0.017, 1.899, 0.421],
        [x + 0.016, 1.899, 0.421],
        [x + 0.023, 1.872, 0.421],
      ],
      0.006,
    );
  }

  // Horizontal fascia, clear multi-reflector lamps, cowl wipers and circular bumper lamps.
  faceBand(group, m.trim, -0.814, 0.814, 0.736, 0.943, 0.004);
  faceBand(group, m.black, -0.43, 0.43, 0.748, 0.936, 0.008);
  faceBand(group, m.trim, -0.423, 0.423, 0.839, 0.858, 0.013);
  addSuzukiBadge(group, m.chrome, [0, 0.846, frontZ(0, 0.846) + 0.019], 0.089);
  for (const s of [-1, 1]) {
    const left = s > 0 ? 0.433 : -0.804,
      right = s > 0 ? 0.804 : -0.433;
    faceBand(group, m.steel, left, right, 0.754, 0.932, 0.012);
    faceBand(group, m.silver, left, right, 0.759, 0.774, 0.017);
    const lampX = s * 0.545;
    const housing = new THREE.Group();
    housing.position.set(lampX, 0.845, frontZ(lampX, 0.845) + 0.022);
    housing.rotation.y = s * 0.115;
    const bowl = part(
      housing,
      surfaceOfRevolution(
        [
          [0.018, 0.004],
          [0.044, -0.005],
          [0.068, 0.006],
          [0.077, 0.016],
        ],
        20,
      ),
      m.alloy,
    );
    bowl.scale.set(1.18, 0.94, 1);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      rod(
        housing,
        m.chrome,
        [0.03 * Math.cos(a), 0.024 * Math.sin(a), 0.007],
        [0.081 * Math.cos(a), 0.064 * Math.sin(a), 0.017],
        0.0025,
        4,
      );
    }
    const reflectorLip = ring(housing, m.chrome, 0.073, 0.004, [0, 0, 0.016]);
    reflectorLip.scale.set(1.18, 0.94, 1);
    disk(housing, m.silver, 0.022, 0.012, [0, 0, 0.014], 16);
    group.add(housing);
    const indicator = s * 0.714;
    box(
      group,
      m.amber,
      [0.055, 0.071, 0.011],
      [indicator, 0.846, frontZ(indicator, 0.846) + 0.018],
      0.005,
    ).rotation.y = s * 0.55;
    for (let i = 0; i < 7; i++) {
      const x = s * (0.665 + i * 0.018);
      faceBand(group, m.steel, x - 0.002, x + 0.002, 0.776, 0.907, 0.024);
    }
    faceBand(group, m.clearLens, left, right, 0.763, 0.922, 0.029);
    const fogX = s * 0.65,
      fogY = 0.599;
    const lamp = new THREE.Group();
    lamp.position.set(fogX, fogY, frontZ(fogX, fogY) + 0.014);
    lamp.rotation.y = s * 0.29;
    disk(lamp, m.trim, 0.071, 0.012, [0, 0, 0], 24);
    ring(lamp, m.paint, 0.065, 0.01, [0, 0, 0.012]);
    disk(lamp, m.chrome, 0.048, 0.009, [0, 0, 0.014], 24);
    disk(lamp, m.clearLens, 0.044, 0.01, [0, 0, 0.021], 24);
    group.add(lamp);
    const baseX = s * 0.347;
    pipe(
      group,
      m.black,
      [
        [baseX + 0.155, 1.205, windscreenZ(baseX + 0.155, 1.205) + 0.014],
        [baseX + 0.056, 1.238, windscreenZ(baseX + 0.056, 1.238) + 0.018],
        [baseX - 0.083, 1.246, windscreenZ(baseX - 0.083, 1.246) + 0.017],
      ],
      0.006,
    );
    const blade: Position[] = [];
    for (let i = 0; i < 8; i++) {
      const x = baseX - 0.217 + i * 0.059,
        y = 1.242 + 0.014 * Math.sin((i * Math.PI) / 7);
      blade.push([x, y, windscreenZ(x, y) + 0.025]);
    }
    pipe(group, m.black, blade, 0.008);
  }
  // Lower intake has a narrower top edge and painted ends.
  sheet(group, m.black, 16, 2, (u, v) => {
    const x = lerp(-1, 1, u) * lerp(0.514, 0.474, v),
      y = lerp(0.484, 0.574, v);
    return [x, y, frontZ(x, y) + 0.005];
  });
  faceBand(group, m.trim, -0.486, 0.486, 0.495, 0.505, 0.01);
  faceBand(group, m.trim, -0.477, 0.477, 0.535, 0.544, 0.01);
  faceBand(group, m.trim, -0.81, 0.81, 0.415, 0.43, 0.003);
}

function addInterior(group: THREE.Group, m: BaseFinishes) {
  for (const s of [-1, 1]) {
    box(group, m.cabinInterior, [0.043, 0.334, 1.108], [s * 0.78, 1.029, 1.098], 0.018);
    box(group, m.trim, [0.071, 0.034, 0.261], [s * 0.745, 1.081, 1.043], 0.012);
    box(group, m.trim, [0.03, 0.034, 0.083], [s * 0.756, 1.157, 1.266], 0.009);
  }
  box(group, m.black, [1.39, 0.235, 0.045], [0, 0.609, 0.501], 0.006);
  box(group, m.cabinInterior, [1.52, 0.09, 1.24], [0, 0.741, 1.124], 0.035);
  const dash = box(group, m.trim, [1.46, 0.16, 0.318], [0, 1.14, 1.64], 0.045);
  dash.rotation.x = 0.08;
  for (const x of [-0.387, 0.387]) {
    box(group, m.cabinInterior, [0.506, 0.129, 0.416], [x, 0.978, 0.954], 0.056);
    const seat = box(group, m.cabinInterior, [0.498, 0.473, 0.115], [x, 1.224, 0.725], 0.051);
    seat.rotation.x = -0.1;
    box(group, m.trim, [0.248, 0.154, 0.093], [x, 1.516, 0.684], 0.04);
    for (const dx of [-0.077, 0.077]) rod(group, m.steel, [x + dx, 1.425, 0.699], [x + dx, 1.472, 0.692], 0.008);
  }
  box(group, m.black, [0.323, 0.078, 0.133], [0.414, 1.248, 1.534], 0.029);
  const wheel = new THREE.Group();
  wheel.position.set(0.414, 1.216, 1.408);
  wheel.rotation.x = -0.42;
  ring(wheel, m.trim, 0.142, 0.012, [0, 0, 0]);
  disk(wheel, m.black, 0.049, 0.035, [0, 0, 0.003], 18);
  for (const a of [0.22, Math.PI - 0.22, Math.PI * 1.5])
    rod(wheel, m.trim, [0, 0, 0], [0.128 * Math.cos(a), 0.128 * Math.sin(a), 0], 0.01);
  group.add(wheel);
  rod(group, m.black, [0, 0.79, 1.26], [0, 1.018, 1.212], 0.012);
  part(group, new THREE.SphereGeometry(0.023, 10, 8), m.trim, [0, 1.019, 1.211]);
  box(group, m.trim, [0.164, 0.046, 0.032], [0, 1.722, 1.363], 0.014);
  rod(group, m.black, [0, 1.8, 1.322], [0, 1.737, 1.355], 0.008);
}

function addSteelWheels(group: THREE.Group, m: BaseFinishes) {
  const wheel = new THREE.Group(),
    rim = 0.1651,
    face = 0.065;
  // 165/80 R13, perforated pressed steel centre, separate bead/rim and four lug nuts.
  const sidewall = surfaceOfRevolution(
    [
      [rim - 0.007, -0.074],
      [0.189, -0.079],
      [0.243, -0.0825],
      [0.276, -0.076],
      [0.292, -0.064],
      [tireRadius, -0.051],
      [tireRadius, 0.051],
      [0.292, 0.064],
      [0.276, 0.076],
      [0.243, 0.0825],
      [0.189, 0.079],
      [rim - 0.007, 0.074],
    ],
    48,
  );
  part(wheel, sidewall, m.tire);
  ring(wheel, m.tire, 0.268, 0.002, [0, 0, 0.076]);
  part(
    wheel,
    surfaceOfRevolution(
      [
        [0.155, 0.073],
        [0.162, 0.077],
        [0.171, 0.074],
        [0.173, 0.067],
        [0.163, 0.059],
        [0.146, 0.054],
        [0.138, 0.055],
      ],
      48,
    ),
    m.silver,
  );
  disk(wheel, m.black, 0.154, 0.055, [0, 0, 0.015], 40);
  const discShape = new THREE.Shape();
  discShape.absarc(0, 0, 0.146, 0, Math.PI * 2, false);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const hole = new THREE.Path();
    hole.absellipse(0.114 * Math.cos(a), 0.114 * Math.sin(a), 0.01, 0.015, 0, Math.PI * 2, true, a);
    discShape.holes.push(hole);
  }
  const stampedDisc = extrude(discShape, 0.004, 0, 1, 5);
  const vertices = stampedDisc.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) {
    const radius = Math.hypot(vertices.getX(i), vertices.getY(i));
    vertices.setZ(i, vertices.getZ(i) + 0.009 * Math.sin(Math.PI * Math.min(1, radius / 0.146)));
  }
  stampedDisc.computeVertexNormals();
  part(wheel, stampedDisc, m.steel, [0, 0, face - 0.011]);
  ring(wheel, m.alloy, 0.151, 0.0035, [0, 0, 0.066]);
  ring(wheel, m.silver, 0.089, 0.002, [0, 0, 0.065]);
  part(
    wheel,
    surfaceOfRevolution(
      [
        [0.041, 0.082],
        [0.055, 0.08],
        [0.071, 0.07],
        [0.084, 0.065],
        [0.095, 0.057],
      ],
      28,
    ),
    m.silver,
  );
  disk(wheel, m.trim, 0.036, 0.019, [0, 0, 0.078], 20);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI * (0.25 + i * 0.5);
    disk(wheel, m.chrome, 0.011, 0.014, [0.057 * Math.cos(a), 0.057 * Math.sin(a), 0.077], 6);
  }
  for (const s of [-1, 1]) {
    for (const z of [frontAxle, rearAxle]) {
      const w = wheel.clone();
      w.position.set(s * (z === frontAxle ? 0.735 : 0.73), tireRadius, z);
      w.rotation.y = (s * Math.PI) / 2;
      group.add(w);
    }
  }
}
function addChassis(group: THREE.Group, m: BaseFinishes) {
  for (const s of [-1, 1]) {
    box(group, m.black, [0.072, 0.118, 3.93], [s * 0.425, 0.451, -0.111], 0.009);
    for (const z of [frontAxle - 0.347, rearAxle - 0.334]) {
      const shield = box(group, m.black, [0.244, 0.247, 0.018], [s * 0.72, 0.302, z], 0.007);
      shield.rotation.x = -0.09;
    }
    for (const z of [rearAxle - 0.33, rearAxle + 0.335]) {
      pipe(
        group,
        m.steel,
        [
          [s * 0.788, 0.703, z],
          [s * 0.787, 0.496, z + (z > rearAxle ? 0.124 : -0.124)],
        ],
        0.022,
      );
    }
    // Parallel leaf spring leaves increase in length towards their mounts.
    for (let i = 0; i < 3; i++) {
      const length = 0.59 + i * 0.12;
      const points: Position[] = [];
      for (let j = 0; j <= 8; j++) {
        const t = j / 4 - 1;
        points.push([s * 0.496, 0.257 + i * 0.011 + 0.1 * t * t, rearAxle + (t * length) / 2]);
      }
      pipe(group, m.black, points, 0.012, 6);
    }
    for (const [z, sign] of [
      [0.04, 1],
      [-1.94, -1],
    ]) {
      pipe(
        group,
        m.steel,
        [
          [s * 0.8, 0.701, z],
          [s * 0.594, 0.514, z + 0.09 * sign],
          [s * 0.425, 0.494, z + 0.14 * sign],
        ],
        0.02,
      );
    }
  }
  for (const z of [-1.91, -1.49, -0.78, -0.19, 0.33, 0.83, 1.53]) {
    box(group, m.trim, [1.48, 0.065, 0.061], [0, z > 0.48 ? 0.409 : 0.684, z], 0.006);
  }
  rod(group, m.black, [-0.735, tireRadius, rearAxle], [0.735, tireRadius, rearAxle], 0.044);
  const diff = part(group, new THREE.SphereGeometry(0.115, 16, 10), m.black, [0, 0.3, rearAxle]);
  diff.scale.set(1.14, 0.86, 1.35);
  rod(group, m.trim, [0, 0.34, rearAxle], [0, 0.446, 0.775], 0.027);
  box(group, m.black, [0.405, 0.219, 0.573], [0.54, 0.512, -0.314], 0.036);
  for (const z of [-0.474, -0.159]) box(group, m.steel, [0.414, 0.224, 0.021], [0.54, 0.512, z], 0.008);
  box(group, m.trim, [0.343, 0.232, 0.457], [-0.57, 0.493, -0.25], 0.014);
  for (const y of [0.412, 0.552]) box(group, m.black, [0.027, 0.021, 0.477], [-0.747, y, -0.25], 0.006);
  const spare = new THREE.Group();
  part(spare, new THREE.TorusGeometry(0.215, 0.067, 10, 30), m.tire);
  disk(spare, m.steel, 0.163, 0.055, [0, 0, 0], 24);
  spare.rotation.x = Math.PI / 2;
  spare.position.set(0, 0.456, -1.732);
  group.add(spare);
  for (const s of [-1, 1]) {
    const t = new THREE.Group();
    t.position.set(s * 0.643, 0.608, bedRear + 0.023);
    t.rotation.y = Math.PI;
    // Both lamps are recessed into the painted rear crossmember, below the gate.
    box(t, m.paint, [0.405, 0.169, 0.073], [0, 0.016, -0.031], 0.013);
    box(t, m.black, [0.317, 0.098, 0.032], [0, -0.012, 0.003], 0.008);
    box(t, m.tailLed, [0.135, 0.03, 0.009], [0, 0.071, 0.009], 0.004);
    box(t, m.tailLed, [0.142, 0.084, 0.014], [-s * 0.059, -0.012, 0.024], 0.006);
    box(t, m.amber, [0.077, 0.084, 0.014], [s * 0.108, -0.012, 0.024], 0.006);
    box(t, m.clearLens, [0.057, 0.084, 0.014], [s * 0.038, -0.012, 0.024], 0.004);
    group.add(t);
  }
  box(group, m.trim, [0.424, 0.146, 0.026], [0, 0.607, bedRear + 0.019], 0.012);
}

function addDeck(group: THREE.Group, m: BaseFinishes) {
  box(group, m.paint, [1.718, 0.073, 2.571], [0, deckY - 0.044, bedCenter], 0.012);
  // Shallow trapezoidal pressings are part of the painted steel floor.
  for (let i = -6; i <= 6; i++) {
    const x = i * 0.123;
    box(group, m.paint, [0.043, 0.016, 2.471], [x, deckY - 0.008, bedCenter], 0.007);
  }
  for (const s of [-1, 1]) {
    for (const z of [bedRear + 0.11, bedRear + 0.91, bedFront - 0.12]) {
      const plug = disk(group, m.trim, 0.014, 0.004, [s * 0.682, deckY - 0.004, z], 12);
      plug.rotation.x = -Math.PI / 2;
    }
    box(group, m.paint, [0.059, 0.049, 2.562], [s * 0.836, 0.73, bedCenter], 0.007);
  }
  box(group, m.paint, [1.72, gateHeight, 0.029], [0, deckY + gateHeight * 0.5, bedFront - 0.011], 0.007);
}

function gateStamp() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.font = "900 104px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // Printed light and shade on opposite sides leave the base paint visible through the embossing.
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = "rgba(25,27,30,.47)";
  ctx.strokeText("S U Z U K I", 385, 71);
  ctx.strokeStyle = "rgba(245,245,240,.54)";
  ctx.strokeText("S U Z U K I", 383, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.62 });
}

function buildGates(m: BaseFinishes, open: boolean, stamp: Material | null) {
  const group = new THREE.Group();
  function gate(length: number, side: boolean, x: number, z: number, angle: number) {
    const mount = new THREE.Group(),
      panel = new THREE.Group();
    mount.position.set(x, deckY, z);
    mount.rotation.y = angle;
    panel.rotation.x = open ? 2.88 : 0;
    mount.add(panel);
    group.add(mount);
    // Both views expose the same formed panel, lip, inner gussets and chain hooks.
    const profile: Point[] = [
      [0, 0.0],
      [0.018, 0.012],
      [0.048, 0.012],
      [0.063, 0.006],
      [0.118, 0.006],
      [0.133, 0.014],
      [0.144, 0.014],
      [0.155, 0.007],
      [0.25, 0.007],
      [0.272, 0.013],
      [0.29, 0.013],
    ];
    sheet(panel, m.paint, 1, profile.length - 1, (u, v) => {
      const [y, d] = profile[Math.round(v * (profile.length - 1))];
      return [length * (u - 0.5), y, d];
    });
    if (!side && stamp) part(panel, new THREE.PlaneGeometry(1.34, 0.223), stamp, [0, 0.159, 0.017]);
    box(panel, m.paint, [length, 0.017, 0.042], [0, 0.282, 0], 0.006);
    box(panel, m.paint, [length, 0.017, 0.034], [0, 0.014, 0], 0.005);
    box(panel, m.paint, [length - 0.014, 0.249, 0.01], [0, 0.143, -0.009], 0.003);
    for (const s of [-1, 1]) {
      box(panel, m.paint, [0.032, 0.28, 0.043], [s * (length / 2 - 0.016), 0.147, 0], 0.006);
      box(panel, m.steel, [0.028, 0.068, 0.019], [s * (length / 2 - 0.038), 0.25, 0.023], 0.004);
    }
    const gussets = side ? [-0.39, -0.19, 0.0, 0.19, 0.39] : [-0.29, 0.0, 0.29];
    for (const pct of gussets) {
      const a = length * pct;
      box(panel, m.paint, [0.036, 0.241, 0.027], [a, 0.144, -0.025], 0.006);
      // Hinge barrel stays on the bed as the panel folds down.
      rod(mount, m.steel, [a - 0.042, 0, 0.002], [a + 0.042, 0, 0.002], 0.012, 8);
      box(panel, m.paint, [0.064, 0.037, 0.024], [a, 0.015, 0.008], 0.005);
      pipe(
        group,
        m.steel,
        side
          ? [
              [x, 0.688, z - a * Math.sin(angle)],
              [x, 0.665, z - a * Math.sin(angle) + 0.032],
              [x, 0.684, z - a * Math.sin(angle) + 0.054],
            ]
          : [
              [x + a, 0.688, z],
              [x + a, 0.664, z],
              [x + a + 0.028, 0.684, z],
            ],
        0.006,
        6,
      );
    }
  }
  gate(2.545, true, 0.858, bedCenter, Math.PI / 2);
  gate(2.545, true, -0.858, bedCenter, -Math.PI / 2);
  gate(1.715, false, 0, bedRear, Math.PI);
  return batchParts(group, open ? "CARRY folded drop sides" : "CARRY latched drop sides");
}

function addLoad(g: THREE.Group, m: BaseFinishes) {
  const tape = finish("carton sealing tape", 0xae8156, 0.64);
  const webbing = finish("woven load strap", 0x876144, 0.91);
  for (const x of [-0.48, 0, 0.48]) box(g, m.wood, [0.072, 0.071, 1.68], [x, deckY + 0.043, -0.58], 0.004);
  for (let i = 0; i < 9; i++) box(g, m.wood, [1.2, 0.018, 0.151], [0, deckY + 0.09, 0.16 - i * 0.186], 0.003);
  for (const x of [-0.292, 0.292]) {
    for (const z of [-1.1, -0.575, -0.05]) {
      box(g, m.cardboard, [0.573, 0.376, 0.513], [x, 1.041, z], 0.009);
      box(g, tape, [0.056, 0.008, 0.52], [x, 1.231, z], 0.002);
    }
  }
  for (const z of [-1.1, -0.05]) {
    // Straps return vertically down the load to the pallet on both sides.
    box(g, webbing, [1.187, 0.009, 0.035], [0, 1.236, z + 0.105]);
    for (const s of [-1, 1]) box(g, webbing, [0.008, 0.384, 0.035], [s * 0.588, 1.045, z + 0.105]);
  }
}
function addCanopy(g: THREE.Group, m: BaseFinishes) {
  const hoops = [bedRear + 0.09, -1.21, -0.41, bedFront - 0.09];
  for (const z of hoops) {
    for (const s of [-1, 1]) {
      box(g, m.steel, [0.044, 0.092, 0.061], [s * 0.814, deckY + 0.039, z], 0.004);
      pipe(
        g,
        m.steel,
        [
          [s * 0.814, deckY + 0.057, z],
          [s * 0.814, 1.662, z],
          [s * 0.748, 1.827, z],
          [s * 0.49, 1.919, z],
          [0, 1.959, z],
        ],
        0.014,
      );
    }
  }
  const z0 = hoops[0] - 0.033,
    z1 = hoops.at(-1)! + 0.033;
  // Canvas wraps the arched hoops; hem and cover sag between supports, rear stays accessible.
  const shell: Point[] = [
    [-0.835, 1.355],
    [-0.832, 1.667],
    [-0.763, 1.844],
    [-0.5, 1.938],
    [0, 1.976],
    [0.5, 1.938],
    [0.763, 1.844],
    [0.832, 1.667],
    [0.835, 1.355],
  ];
  sheet(g, m.tarp, shell.length - 1, 60, (u, v) => {
    const [x, y] = shell[Math.round(u * (shell.length - 1))],
      z = lerp(z0, z1, v);
    const sag = 0.028 * Math.sin(v * 3 * Math.PI) ** 2;
    return [x + 0.01 * Math.sign(x) * Math.sin(v * 6 * Math.PI), y - sag, z];
  });
  contour(
    g,
    m.tarp,
    [[-0.831, 1.105], [0.831, 1.105], ...[...shell].reverse()],
    (x, y) => [x, y, z1],
    undefined,
    0.01,
  );
  for (const s of [-1, 1]) {
    for (const z of hoops) {
      pipe(
        g,
        m.trim,
        [
          [s * 0.83, 1.367, z],
          [s * 0.826, 1.057, z],
        ],
        0.006,
      );
    }
    for (let i = 0; i < 3; i++) {
      const start = hoops[i],
        end = hoops[i + 1];
      pipe(
        g,
        m.tarp,
        [
          [s * 0.835, 1.355, start],
          [s * 0.835, 1.33, (start + end) / 2],
          [s * 0.835, 1.355, end],
        ],
        0.009,
      );
    }
  }
  rod(g, m.tarp, [-0.751, 1.816, z0], [0.751, 1.816, z0], 0.049, 16);
}
function addLiner(group: THREE.Group, m: BaseFinishes) {
  const top = deckY + 0.007;
  box(group, m.steel, [1.647, 0.01, 2.539], [0, top - 0.005, bedCenter], 0.003);
  // Form the raised chequer pattern in a single buffer rather than one mesh per tread.
  const pts: number[] = [],
    idx: number[] = [];
  for (let row = 0; row < 41; row++) {
    for (let col = 0; col < 24; col++) {
      const x = (col - 11.5) * 0.068 + (row % 2) * 0.013,
        z = bedCenter + (row - 20) * 0.061;
      const n = pts.length / 3,
        sign = (row + col) % 2 ? 1 : -1;
      pts.push(
        x - 0.018,
        top + 0.0005,
        z - 0.018 * sign,
        x + 0.006,
        top + 0.0005,
        z - 0.006 * sign,
        x + 0.018,
        top + 0.0005,
        z + 0.018 * sign,
        x - 0.006,
        top + 0.0005,
        z + 0.006 * sign,
        x,
        top + 0.003,
        z,
      );
      const order = sign > 0 ? [0, 3, 2, 1] : [0, 1, 2, 3];
      for (let k = 0; k < 4; k++) idx.push(n + order[k], n + order[(k + 1) % 4], n + 4);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  part(group, geo, m.silver);
}
function addWorkLights(group: THREE.Group, m: BaseFinishes, canopy: boolean) {
  const z = canopy ? bedRear + 0.09 : 0.425,
    y = canopy ? 1.776 : 1.836;
  for (const s of [-1, 1]) {
    const x = s * (canopy ? 0.743 : 0.563);
    rod(group, m.steel, [x, y + 0.033, z], [x, y - 0.01, z - 0.068], 0.01);
    box(group, m.trim, [0.114, 0.085, 0.05], [x, y - 0.033, z - 0.079], 0.01);
    box(group, m.chrome, [0.099, 0.066, 0.006], [x, y - 0.033, z - 0.107], 0.003);
    for (const dx of [-0.026, 0, 0.026]) {
      for (const dy of [-0.015, 0.015]) disk(group, m.drl, 0.011, 0.007, [x + dx, y - 0.033 + dy, z - 0.111], 10);
    }
  }
}
export function createCarry(): CarModelHandle {
  const m = baseMaterials(0xf0f0f0);
  // Painted sheet-metal, window seals, and fabric have two visible faces.
  m.glass.roughness = 0.17;
  m.clearLens.opacity = 0.19;
  m.alloy.side = THREE.DoubleSide;
  m.paint.side = THREE.DoubleSide;
  m.black.side = THREE.DoubleSide;
  m.trim.side = THREE.DoubleSide;
  m.tarp.side = THREE.DoubleSide;
  const body = new THREE.Group();
  addCab(body, m);
  addInterior(body, m);
  addChassis(body, m);
  addDeck(body, m);
  addSteelWheels(body, m);
  addPlates(body, "CARRY", [0, 0.603, 2.095], [0, 0.605, bedRear - 0.001]);
  const stamp = gateStamp();
  const closed = buildGates(m, false, stamp),
    open = buildGates(m, true, stamp);
  const cargo = buildOption("CARRY pallet and secured cartons", m, addLoad);
  const canopy = buildOption("CARRY hoops and canvas", m, addCanopy);
  const liner = buildOption("CARRY aluminium chequer plate", m, addLiner);
  const lamps = buildOption("CARRY headboard work lamps", m, (g, f) => addWorkLights(g, f, false));
  const canopyLamps = buildOption("CARRY rear hoop work lamps", m, (g, f) => addWorkLights(g, f, true));
  const model = new THREE.Group();
  model.name = "CARRY";
  model.add(
    batchParts(body, "CARRY chassis, cab and deck"),
    closed,
    open,
    cargo,
    canopy,
    liner,
    lamps,
    canopyLamps,
  );
  open.visible = false;
  return {
    model,
    configure(paint, accessories) {
      m.paint.color.set(paint.hex);
      open.visible = accessories.has("openGates");
      closed.visible = !open.visible;
      canopy.visible = accessories.has("canopy");
      cargo.visible = accessories.has("cargoLoad");
      liner.visible = accessories.has("bedLiner");
      lamps.visible = accessories.has("workLights") && !canopy.visible;
      canopyLamps.visible = accessories.has("workLights") && canopy.visible;
    },
  };
}
