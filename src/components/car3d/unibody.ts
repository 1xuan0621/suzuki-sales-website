import * as THREE from "three";
import {
  addWheelWell,
  type BaseFinishes,
  batchParts,
  box,
  makeAutoWheel,
  part,
  type Point,
  type Position,
  rod,
  roundedPath,
} from "./primitives";
import { addCabinInterior } from "./modelParts";

type Material = THREE.MeshStandardMaterial;
type Surface = (u: number, v: number, clearance: number) => Position;
type Side = 1 | -1;
const sides: Side[] = [-1, 1];
const lerp = THREE.MathUtils.lerp;

function geometry(vertices: number[], indices: number[], outward: Position, normals?: number[]) {
  const reference = new THREE.Vector3(...outward);
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  const r = new THREE.Vector3();
  for (let i = 0; i < indices.length; i += 3) {
    p.fromArray(vertices, indices[i] * 3);
    q.fromArray(vertices, indices[i + 1] * 3).sub(p);
    r.fromArray(vertices, indices[i + 2] * 3).sub(p);
    if (q.cross(r).dot(reference) < 0) {
      [indices[i + 1], indices[i + 2]] = [indices[i + 2], indices[i + 1]];
    }
  }
  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  mesh.setIndex(indices);
  if (normals) mesh.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  else mesh.computeVertexNormals();
  return mesh;
}

function grid(
  g: THREE.Group,
  m: Material,
  surface: Surface,
  nx: number,
  ny: number,
  outward: Position,
  normalAt?: (u: number, v: number) => Position,
) {
  const vertices: number[] = [], faces: number[] = [], normals: number[] = [];
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      vertices.push(...surface(i / nx, j / ny, 0));
      if (normalAt) normals.push(...normalAt(i / nx, j / ny));
      if (j < ny && i < nx) {
        const a = j * (nx + 1) + i;
        faces.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1);
      }
    }
  }
  part(g, geometry(vertices, faces, outward, normalAt ? normals : undefined), m);
}

/** Project trim onto the same curved sheet as its mounting surface. */
export function panel(
  g: THREE.Group,
  m: Material,
  surface: Surface,
  outline: Point[],
  outward: Position,
  clearance = 0.004,
  radius = 0.012,
  spacing = 0.08,
) {
  const boundary = roundedPath(outline, radius).getPoints(3);
  if (boundary[0].equals(boundary[boundary.length - 1])) boundary.pop();
  const triangles = THREE.ShapeUtils.triangulateShape(boundary, []);
  const vertices: number[] = [], faces: number[] = [], normals: number[] = [];
  const vertexIds = new Map<string, number>();
  const reference = new THREE.Vector3(...outward);
  const tangentU = new THREE.Vector3(), tangentV = new THREE.Vector3();
  const epsilon = 0.0002;
  function vertex(u: number, v: number) {
    const key = Math.round(u * 1e7) + "," + Math.round(v * 1e7);
    const existing = vertexIds.get(key);
    if (existing !== undefined) return existing;
    const index = vertices.length / 3;
    vertices.push(...surface(u, v, clearance));
    // Triangulation is only a sampling pattern. The optical surface has the
    // same tangent at each parameter coordinate, even across ear boundaries.
    const u0 = surface(u - epsilon, v, clearance), u1 = surface(u + epsilon, v, clearance);
    const v0 = surface(u, v - epsilon, clearance), v1 = surface(u, v + epsilon, clearance);
    tangentU.set(u1[0] - u0[0], u1[1] - u0[1], u1[2] - u0[2]);
    tangentV.set(v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]);
    const normal = tangentU.cross(tangentV).normalize();
    if (normal.dot(reference) < 0) normal.negate();
    if (normal.lengthSq() === 0) normal.copy(reference).normalize();
    normals.push(normal.x, normal.y, normal.z);
    vertexIds.set(key, index);
    return index;
  }
  for (const [a, b, c] of triangles) {
    const p = boundary[a], q = boundary[b], r = boundary[c];
    const divisions = Math.max(1, Math.min(36, Math.ceil(Math.max(p.distanceTo(q), q.distanceTo(r), r.distanceTo(p)) / spacing)));
    // Adjacent faces in this triangle share grid points. Only do the coordinate
    // lookup once per point, retaining the panel-wide map at shared boundaries.
    const samples = new Int32Array((divisions + 1) ** 2).fill(-1);
    function sample(i: number, j: number) {
      const at = j * (divisions + 1) + i;
      if (samples[at] < 0) samples[at] = vertex(
        p.x + (q.x - p.x) * i / divisions + (r.x - p.x) * j / divisions,
        p.y + (q.y - p.y) * i / divisions + (r.y - p.y) * j / divisions,
      );
      return samples[at];
    }
    for (let row = 0; row < divisions; row++) {
      for (let col = 0; col < divisions - row; col++) {
        const left = sample(col, row), right = sample(col + 1, row), top = sample(col, row + 1);
        faces.push(left, right, top);
        if (col + row + 1 < divisions) faces.push(right, sample(col + 1, row + 1), top);
      }
    }
  }
  part(g, geometry(vertices, faces, outward, normals), m);
}

export function stroke(g: THREE.Group, m: Material, surface: Surface, points: Point[], radius: number, clearance = 0.006) {
  let previous = surface(...points[0], clearance);
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1], to = points[i];
    const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.09));
    for (let j = 1; j <= count; j++) {
      const next = surface(lerp(from[0], to[0], j / count), lerp(from[1], to[1], j / count), clearance);
      rod(g, m, previous, next, radius, 6);
      previous = next;
    }
  }
}

// Rear to front, in metres: station, shoulder half-width, shoulder height.
type BeltStation = [number, number, number];
interface ShellSpec {
  belt: BeltStation[];
  floor: number;
  axles: [number, number];
  tire: number;
  tireWidth: number;
  rim: number;
  track: number; // front track, also used at the rear unless specified
  rearTrack?: number;
  opening: number;
  angular: boolean;
  endSweep: [number, number];
  // Rear to front: position along belt, position along roof, roof half-width, roof edge height.
  cabin: [number, number, number, number][];
}

export function bodywork(g: THREE.Group, m: BaseFinishes, s: ShellSpec) {
  const first = s.belt[0][0], last = s.belt[s.belt.length - 1][0];
  const compactHatch = !s.angular;
  const rearTrack = s.rearTrack ?? s.track;
  const trackAt = (axle: number) => axle === s.axles[0] ? rearTrack : s.track;
  const beltAt = (z: number) => {
    const i = s.belt.findIndex((p) => p[0] >= z);
    const lo = s.belt[Math.max(i < 0 ? s.belt.length - 1 : i - 1, 0)], hi = s.belt[i < 0 ? s.belt.length - 1 : i];
    const t = hi === lo ? 0 : (z - lo[0]) / (hi[0] - lo[0]);
    if (!compactHatch || lo === hi) return { width: lerp(lo[1], hi[1], t), height: lerp(lo[2], hi[2], t) };
    // A continuous tangent along the hatchback shoulder also carries through the bonnet.
    const prev = s.belt[Math.max(0, i - 2)], next = s.belt[Math.min(s.belt.length - 1, i + 1)];
    const span = hi[0] - lo[0];
    function interpolate(axis: 1 | 2) {
      const a = (hi[axis] - prev[axis]) / (hi[0] - prev[0]) * span;
      const b = (next[axis] - lo[axis]) / (next[0] - lo[0]) * span;
      return lerp(lo[axis], hi[axis], t * t * (3 - 2 * t)) + t * (1 - t) * ((1 - t) * a - t * b);
    }
    return { width: interpolate(1), height: interpolate(2) };
  };
  const smoothEnd = (distance: number) => 1 - THREE.MathUtils.smoothstep(distance, 0, 0.86);
  const sweep = (z: number) => s.endSweep[0] * smoothEnd(z - first) - s.endSweep[1] * smoothEnd(last - z);
  const corner = (x: number) => 0.37 * x * x + 0.63 * Math.pow(x, 8);
  const archY = (z: number, extra = 0) => {
    const d = Math.min(...s.axles.map((a) => Math.abs(a - z)));
    const radius = s.opening + extra;
    if (d >= radius) return s.floor;
    const t = d / radius;
    if (s.angular) {
      const outline: Point[] = [[0, 1], [0.48, 0.98], [0.84, 0.68], [0.97, 0.19], [1, (s.floor - s.tire) / radius]];
      const idx = outline.findIndex(([u]) => u >= t);
      const lo = outline[Math.max(idx - 1, 0)], hi = outline[idx];
      return s.tire + radius * (hi === lo ? hi[1] : lerp(lo[1], hi[1], (t - lo[0]) / (hi[0] - lo[0])));
    }
    if (t > 0.98) return lerp(s.tire + 0.199 * radius, s.floor, (t - 0.98) / 0.02);
    return s.tire + Math.sqrt(1 - t * t) * radius;
  };
  const side = (sign: Side): Surface => (z, y, offset) => {
    const { width, height } = beltAt(z);
    const v = THREE.MathUtils.clamp((y - s.floor) / (height - s.floor), 0, 1);
    const waist = Math.sin(Math.PI * v);
    const flange = s.angular ? -0.028 * Math.exp(-Math.pow((v - 0.40) / 0.16, 2)) : 0;
    // The stamped shoulder rolls into the hood below the belt, with a second
    // highlight in the concave door pressing above the rocker.
    const shoulder = 0.061 * Math.pow(v, 5);
    const sill = 0.067 * Math.pow(1 - v, 2.8);
    const swage = (s.angular ? 0.041 : 0.029) * Math.exp(-Math.pow((v - 0.707 - 0.07 * Math.sin(z * 1.52)) / 0.105, 2));
    const archDistance = Math.min(...s.axles.map((a) => Math.abs(z - a)));
    const sillEnd = THREE.MathUtils.smoothstep(z, -1.05, -0.68) * (1 - THREE.MathUtils.smoothstep(z, .50, .91));
    const rocker = .267 + .105 * Math.pow(Math.abs((z + .10) / .93), 2.6);
    // Keep the broad door stamping convex. Only the rising rocker and the wheel lip
    // turn the highlight back; a deep horizontal trough distorts the entire door.
    const archDistanceY = Math.hypot(archDistance, y - s.tire);
    const archLip = Math.exp(-Math.pow((archDistanceY - s.opening - .022) / .040, 2));
    const x = compactHatch
      ? width - .044 * Math.pow(v, 4) - .060 * Math.pow(1 - v, 2.7)
        + .035 * Math.exp(-Math.pow((v - .68 - .025 * Math.cos(z * 1.72)) / .235, 2))
        + .008 * Math.exp(-Math.pow((height - y - .045) / .038, 2))
        + .024 * Math.exp(-Math.pow(archDistance / .57, 4)) * waist
        + .009 * archLip * THREE.MathUtils.smoothstep(y, s.floor, s.tire + .025)
        + sillEnd * (.016 * Math.exp(-Math.pow((y - rocker) / .045, 2))
          - .045 * Math.exp(-Math.pow((y - rocker - .102) / .13, 2)))
      : width - shoulder - sill + 0.027 * waist + flange + swage -
        0.046 * Math.exp(-Math.pow((v - 0.34 - 0.055 * Math.sin(z * 1.62)) / 0.159, 2)) * Math.exp(-Math.pow(z / 1.20, 4)) +
        0.026 * Math.exp(-Math.pow(archDistance / 0.49, 4)) * Math.sin(Math.PI * v);
    const bumper = Math.max(0, 1 - (z - first) / 0.42) * 0.070 - Math.max(0, 1 - (last - z) / 0.42) * 0.080;
    const rake = Math.pow(1 - v, 3) + 0.34 * Math.pow(v, 6);
    return [sign * (x + offset), y, z + sweep(z) + bumper * rake];
  };
  const realSideZ = (z: number) => side(1)(z, s.tire, 0)[2];
  const sideStation = (targetZ: number) => {
    let lo = first, hi = last;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (realSideZ(mid) < targetZ) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
  // The Swift clamshell has one shallow crown from the cowl to its leading seam.
  const deckRise = (u: number) => (compactHatch ? .047 : .060) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 4)));
  const deck: Surface = (u, z, d) => {
    const { height } = beltAt(z);
    const edge = side(1)(z, height, 0);
    const middleZ = z + 0.023 * (smoothEnd(z - first) - smoothEnd(last - z));
    return [u * edge[0], height + deckRise(u) + d, lerp(middleZ, edge[2], corner(u))];
  };
  const face = (end: Side): Surface => (u, v, d) => {
    const z = end === 1 ? last : first;
    const y = lerp(s.floor, beltAt(z).height, v);
    const edge = side(1)(z, y, 0);
    const middleZ = z - end * (0.080 * Math.pow(1 - v, 3) + 0.023 * Math.pow(v, 6));
    // Press the number-plate pocket and hatch release into the rear bumper
    // rather than laying a plate over a continuous flat wall.
    const pocketWidth = .54 - .072 * Math.min(1, ((v - .234) / .14) ** 2);
    const tailRecess = compactHatch && end === -1
      ? .071 * (1 - THREE.MathUtils.smoothstep(Math.abs(u), pocketWidth - .075, pocketWidth))
          * THREE.MathUtils.smoothstep(v, .103, .159) * (1 - THREE.MathUtils.smoothstep(v, .311, .364)) +
        0.043 * Math.exp(-Math.pow(u / .60, 6) - Math.pow((v - .485) / .074, 2)) +
        Math.exp(-Math.pow(u / .68, 6)) * Math.sin(Math.PI * v) * (
          .042 * Math.exp(-Math.pow((v - .90) / .13, 2))
          - .064 * Math.exp(-Math.pow((v - .695) / .205, 2))
        )
      : 0;
    // The Swift bumper turns sharply at the ledge below each lamp. Its diagonal
    // return sweeps up from the grille to the outer corner of the bumper.
    const span = THREE.MathUtils.smoothstep(Math.abs(u), .35, .57) * (1 - THREE.MathUtils.smoothstep(Math.abs(u), .90, 1));
    const ledge = .195 + .10 * THREE.MathUtils.smoothstep(Math.abs(u), .46, .90);
    const frontFold = compactHatch && end === 1
      ? span * (.021 * Math.exp(-Math.pow((v - ledge) / .095, 2))
        - .038 * Math.exp(-Math.pow((v - ledge - .17) / .14, 2)))
      : 0;
    return [
      u * edge[0] + Math.pow(u, 5) * d,
      y + deckRise(u) * v,
      lerp(middleZ, edge[2], corner(u)) + end * d + tailRecess + frontFold,
    ];
  };
  // One sheet spans the whole optical assembly. u=1 is the tangent between
  // the front bumper and the wing; lighting and lens mouldings share that edge.
  const lensGuide = (sign: Side): Surface => (u, v, d) => {
    const shoulder = beltAt(last).height;
    if (u <= 1) {
      const crown = deckRise(u);
      const targetY = lerp(s.floor, shoulder, v) + 0.025 * v * (1 - THREE.MathUtils.smoothstep(u, 0.70, 1));
      const heightFraction = (targetY - s.floor) / (shoulder - s.floor + crown);
      const point = face(1)(sign * u, heightFraction, 0);
      const angle = THREE.MathUtils.smoothstep(u, 0.45, 1) * Math.PI / 2;
      return [point[0] + sign * d * Math.sin(angle), point[1], point[2] + d * Math.cos(angle)];
    }
    const z = last - (u - 1) * 1.36;
    return side(sign)(z, lerp(s.floor, beltAt(z).height, v), d);
  };
  const headlamp = (sign: Side): Surface => {
    const guide = lensGuide(sign);
    // The moulded cover rounds the seam between the two stamped panels.
    // A cubic spline keeps the optical reflection continuous at the join.
    return (u, v, d) => {
      const section = Math.floor(u * 36), t = u * 36 - section;
      const weights = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3];
      const result: Position = [0, 0, 0];
      for (let i = 0; i < 4; i++) {
        const p = guide((section + i - 1) / 36, v, d);
        for (let axis = 0; axis < 3; axis++) result[axis] += p[axis] * weights[i] / 6;
      }
      return result;
    };
  };
  // Include the arch tangents explicitly. The painted cutout and its black return
  // must use identical vertices at the steep sides of each wheel opening.
  const hatchStations: number[] = [];
  if (compactHatch) {
    for (let i = 0; i <= 144; i++) hatchStations.push(lerp(first, last, i / 144));
    for (const axle of s.axles) {
      for (const sign of sides) {
        for (const fraction of [.90, .94, .965, .98, .987, .994, 1, 1.01]) {
          hatchStations.push(sideStation(axle + sign * s.opening * fraction));
        }
      }
    }
    hatchStations.sort((a,b) => a - b);
  }
  for (const sign of sides) {
    const sheet = side(sign);
    const span = (u: number) => compactHatch ? hatchStations[Math.round(u * (hatchStations.length - 1))] : lerp(first, last, u);
    function skinCoordinates(u: number, v: number): Point {
      const z = span(u);
      return [z, lerp(archY(realSideZ(z)), beltAt(z).height, v)];
    }
    // Sample the metal stamping's derivatives without the arch cutout. The
    // tessellation fans in sharply at each opening and would dent the highlight.
    function skinNormal(u: number, v: number): Position {
      const [z, y] = skinCoordinates(u, v);
      const front = sheet(z + 0.002, y, 0), back = sheet(z - 0.002, y, 0);
      const high = sheet(z, y + 0.002, 0), low = sheet(z, y - 0.002, 0);
      const dy = new THREE.Vector3(high[0] - low[0], high[1] - low[1], high[2] - low[2]);
      const dz = new THREE.Vector3(front[0] - back[0], front[1] - back[1], front[2] - back[2]);
      return dy.cross(dz).normalize().multiplyScalar(sign).toArray();
    }
    grid(
      g,
      m.paint,
      (u, v) => sheet(...skinCoordinates(u, v), 0),
      compactHatch ? hatchStations.length - 1 : 192,
      compactHatch ? 54 : 23,
      [sign, 0, 0],
      compactHatch ? skinNormal : undefined,
    );
    // Turn the fender edge inward around the open wheel house.
    grid(
      g,
      m.black,
      (u, v) => {
        const z = span(u);
        const p = sheet(z, archY(realSideZ(z)), 0);
        p[0] -= sign * v * 0.20;
        return p;
      },
      compactHatch ? hatchStations.length - 1 : 176,
      1,
      [0, -1, 0],
    );
    if (s.angular) {
      grid(
        g,
        m.trim,
        (u, v) => {
          const z = span(u);
          return sheet(
            z,
            lerp(archY(realSideZ(z)), Math.max(archY(realSideZ(z), 0.076), s.floor + 0.15 + 0.026 * Math.sin(z * 2.4)), v),
            0.010,
          );
        },
        176,
        4,
        [sign, 0, 0],
      );
    }
    const linerRadius = s.opening * 0.98;
    for (const z of s.axles) {
      addWheelWell(g, m.black, sign * (trackAt(z) / 2 - 0.11), linerRadius + 0.009, z, linerRadius, 0.12);
      // Close the crescent above the tyre when looking obliquely through the arch.
      grid(
        g,
        m.black,
        (u, v) => {
          const axleZ = z + (u * 2 - 1) * (s.opening + 0.035);
          return [sign * (trackAt(z) / 2 - 0.119), lerp(s.floor - 0.035, Math.max(s.floor + .07, archY(axleZ) + .058), v), axleZ];
        },
        36,
        1,
        [sign, 0, 0],
      );
    }
  }
  for (const end of sides) {
    grid(g, m.paint, (u, v) => face(end)(Math.sin((u - 0.5) * Math.PI), v, 0), 64, compactHatch ? 40 : 18, [0, 0, end]);
  }
  for (const [a, b] of [[first, s.cabin[0][0]], [s.cabin[s.cabin.length - 1][0], last]]) {
    grid(g, m.paint, (u, v) => deck(Math.sin((u - 0.5) * Math.PI), lerp(a, b, v), 0), 42, 28, [0, 1, 0]);
  }
  const bellyLength = last - first - (compactHatch ? 1.21 : 0.48);
  box(g, m.black, [s.track - 0.23, 0.095, bellyLength], [0, s.floor + (compactHatch ? 0.002 : -0.027), (last + first) / 2], 0.042);

  const cab = (u: number) => {
    const k = THREE.MathUtils.clamp(u, 0, 1) * (s.cabin.length - 1);
    const lo = s.cabin[Math.floor(k)], hi = s.cabin[Math.ceil(k)];
    const t = k - Math.floor(k);
    if (!compactHatch) return lo.map((v, i) => lerp(v, hi[i], t));
    const before = s.cabin[Math.max(0, Math.floor(k) - 1)], after = s.cabin[Math.min(s.cabin.length - 1, Math.floor(k) + 2)];
    return lo.map((v, i) =>
      0.5 *
      (2 * v + (-before[i] + hi[i]) * t + (2 * before[i] - 5 * v + 4 * hi[i] - after[i]) * t * t +
        (-before[i] + 3 * v - 3 * hi[i] + after[i]) * t * t * t)
    );
  };
  const cabinSide = (sign: Side): Surface => (u, v, d) => {
    const [bottomZ, topZ, topW, topY] = cab(u);
    const { height } = beltAt(bottomZ);
    const edge = side(1)(bottomZ, height, 0);
    return [sign * (lerp(edge[0], topW, v) + Math.sin(Math.PI * v) * 0.018 + d), lerp(height, topY, v), lerp(edge[2], topZ, v)];
  };
  const roof: Surface = (x, u, d) => {
    const [, z, w, y] = cab(u);
    return [
      x * w,
      y + Math.sqrt(Math.max(0, 1 - Math.pow(x, 4))) * 0.037 + d,
      z +
      (1 - Math.pow(x, 4)) * ((compactHatch ? 0.155 : 0.099) * Math.pow(u, 4) - (compactHatch ? 0.108 : 0.073) * Math.pow(1 - u, 4)),
    ];
  };
  const screen = (end: Side): Surface => (x, v, d) => {
    const u = end === 1 ? 1 : 0;
    const [bz] = cab(u);
    const a = deck(x, bz, 0), b = roof(x, u, 0);
    const bulge = Math.sin(Math.PI * v) * (1 - x * x) * 0.021 + d;
    return [lerp(a[0], b[0], v), lerp(a[1], b[1], v) + bulge * 0.5, lerp(a[2], b[2], v) + end * bulge];
  };
  grid(g, m.roofPaint, (u, v) => roof(Math.sin((u - 0.5) * Math.PI), v, 0), 34, 36, [0, 1, 0]);
  for (const sign of sides) {
    const edge = cabinSide(sign);
    // A rolled, painted cant rail separates the glass from the roof. The
    // narrow rain channel follows the convex roof rather than floating on it.
    grid(g, m.roofPaint, (u, v) => edge(u, 0.929 + 0.071 * v, 0.010 * Math.sin(Math.PI * v) + 0.002), 36, 5, [sign, 0, 0]);
    stroke(g, m.trim, roof, [[sign * 0.83, 0.041], [sign * 0.875, 0.24], [sign * 0.88, 0.75], [sign * 0.831, 0.951]], 0.004, 0.003);
  }
  for (const sign of sides) {
    grid(g, m.glass, (u, v) => cabinSide(sign)(u, v, 0), 32, 9, [sign, 0, 0]);
    const glass = screen(sign);
    grid(g, m.glass, (u, v) => glass(u * 2 - 1, v, 0), 24, 10, [0, 0, sign]);
    for (const edge of sides) {
      panel(g, m.black, glass, [[edge, 0], [0.955 * edge, 0], [0.949 * edge, 1], [edge, 1]], [0, 0, sign], 0.004, 0);
    }
    for (const [lo, hi] of [[0, 0.07], [0.952, 1]]) {
      panel(g, m.black, glass, [[-1, lo], [1, lo], [1, hi], [-1, hi]], [0, 0, sign], 0.004, 0);
    }
    const sideGlass = cabinSide(sign);
    for (const [lo, hi] of [[0, 0.045], [0.947, 1]]) {
      panel(g, m.glossBlack, sideGlass, [[0, lo], [1, lo], [1, hi], [0, hi]], [sign, 0, 0], 0.004, 0);
    }
    panel(g, m.glossBlack, sideGlass, [[0.966, 0], [1, 0], [1, 1], [0.955, 1]], [sign, 0, 0]);
  }
  for (const x of [-0.66, 0.22]) {
    stroke(g, m.black, screen(1), [[x - 0.20, 0.069], [x + 0.03, 0.116], [x + 0.32, 0.132]], 0.007, 0.011);
  }
  stroke(g, m.black, screen(-1), [[0.05, 0.103], [0.27, 0.102], [0.67, 0.17]], 0.008, 0.012);
  addCabinInterior(g, m, {
    dashZ: s.cabin.at(-1)![0] - 0.16,
    dashY: s.angular ? 1.0 : 0.85,
    floorY: s.floor + 0.05,
    seatZ: s.angular ? [0.05, -0.92] : [0.02, -0.76],
    seatY: s.angular ? 1.03 : 0.92,
    cabinW: s.angular ? 1.41 : 1.28,
  });
  // Interior door cards, luggage shelf and engine bulkhead close the body as
  // seen through the glazing from the other side of the cabin.
  const frontBelt = s.cabin[s.cabin.length - 1][0], rearBelt = s.cabin[0][0];
  for (const sign of sides) {
    grid(
      g,
      m.cabinInterior,
      (u, v) => {
        const z = lerp(rearBelt, frontBelt, u);
        const p = side(sign)(z, lerp(s.floor + 0.045, beltAt(z).height - 0.014, v), -0.049);
        return p;
      },
      42,
      4,
      [-sign, 0, 0],
    );
  }
  box(g, m.cabinInterior, [rearTrack - 0.13, 0.044, 0.53], [0, beltAt(rearBelt).height - 0.07, rearBelt + (compactHatch ? 0.315 : 0.27)], 0.025);
  box(g, m.cabinInterior, [s.track - 0.11, 0.45, 0.07], [0, beltAt(frontBelt).height - 0.23, frontBelt - 0.075], 0.025);
  const wheels = (style: "aero" | "machined" | "blackSport") => {
    const group = new THREE.Group();
    const wheel = makeAutoWheel(m, { radius: s.tire, width: s.tireWidth, rimRadius: s.rim, style });
    for (const axle of s.axles) {
      for (const sign of sides) {
        const item = wheel.clone();
        item.position.set(sign * trackAt(axle) / 2, s.tire, axle);
        item.rotation.y = sign * Math.PI / 2;
        group.add(item);
      }
    }
    return batchParts(group, style + " wheels");
  };
  return { side, sideStation, deck, face, headlamp, cabinSide, screen, roof, wheels };
}
