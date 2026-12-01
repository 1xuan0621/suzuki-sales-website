import * as THREE from "three";
import type { JimnyAccessoryId } from "./configuration";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Point = [number, number];
type Position = [number, number, number];
type Part = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

function finish(name: string, color: number, roughness: number, metalness = 0) {
  return new THREE.MeshStandardMaterial({ name, color, roughness, metalness });
}

function roundedPath(points: Point[], radius: number) {
  const shape = new THREE.Shape();
  const vertices = points.map(([x, y]) => new THREE.Vector2(x, y));
  vertices.forEach((point, index) => {
    const prev = vertices[(index + vertices.length - 1) % vertices.length];
    const next = vertices[(index + 1) % vertices.length];
    const distance = Math.min(radius, prev.distanceTo(point) * 0.45, next.distanceTo(point) * 0.45);
    const start = prev.clone().sub(point).setLength(distance).add(point);
    const end = next.clone().sub(point).setLength(distance).add(point);
    if (index === 0) shape.moveTo(start.x, start.y);
    else shape.lineTo(start.x, start.y);
    shape.quadraticCurveTo(point.x, point.y, end.x, end.y);
  });
  shape.closePath();
  return shape;
}

function extrude(shape: THREE.Shape, depth: number, bevel = 0, bevelSegments = 2, curveSegments = 4) {
  return new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments, curveSegments,
  });
}

function part(parent: THREE.Group, geometry: THREE.BufferGeometry, material: Part["material"], at: Position = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

function box(parent: THREE.Group, material: Part["material"], size: Position, at: Position, radius = 0) {
  const geometry = radius
    ? new RoundedBoxGeometry(...size, 1, radius)
    : new THREE.BoxGeometry(...size);
  return part(parent, geometry, material, at);
}

function rod(parent: THREE.Group, material: Part["material"], start: Position, end: Position, radius: number) {
  const direction = new THREE.Vector3(...end).sub(new THREE.Vector3(...start));
  const geometry = new THREE.CylinderGeometry(radius, radius, direction.length(), 8);
  const mesh = part(parent, geometry, material);
  mesh.position.set(...start).addScaledVector(direction, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

// Rotate a profile drawn in side elevation (z, y) onto the side of the vehicle.
// Shearing its depth by height gives the cabin sides their inward lean.
function sideProfile(points: Point[], radius: number) {
  return roundedPath(points.map(([z, y]) => [-z, y]), radius);
}

function atSide(shape: THREE.Shape, x: number, depth: number, lean = 0, bevel = 0) {
  const geometry = extrude(shape, depth, bevel);
  return geometry.applyMatrix4(new THREE.Matrix4().set(
    0, -lean, 1, x + lean * 1.08,
    0, 1, 0, 0,
    -1, 0, 0, 0,
    0, 0, 0, 1,
  ));
}

function inset(points: Point[], horizontal: number, vertical: number): Point[] {
  const center = points.reduce(([x, y], p) => [x + p[0] / points.length, y + p[1] / points.length], [0, 0]);
  return points.map(([x, y]) => [center[0] + (x - center[0]) * horizontal, center[1] + (y - center[1]) * vertical]);
}

// The panes bow slightly outwards. Even an orthographic view then picks up
// a soft variation in the studio reflection across the glass.
function glazing(outline: THREE.Shape, position: (x: number, y: number, bow: number) => Position) {
  const boundary = outline.getPoints(4);
  if (boundary[0].equals(boundary[boundary.length - 1])) boundary.pop();
  const center = boundary.reduce((sum, p) => sum.add(p), new THREE.Vector2()).divideScalar(boundary.length);
  const bounds = new THREE.Box2().setFromPoints(boundary);
  const positions: number[] = [];
  const colors: number[] = [];
  const triangles: number[] = [];
  const addVertex = (x: number, y: number, bow: number) => {
    positions.push(...position(x, y, bow));
    const height = (y - bounds.min.y) / (bounds.max.y - bounds.min.y);
    const tint = 0.58 + (1 - height) * 0.56;
    colors.push(tint, tint, tint);
  };
  addVertex(center.x, center.y, 0.017);
  for (const fraction of [0.55, 1]) {
    for (const p of boundary) {
      const x = THREE.MathUtils.lerp(center.x, p.x, fraction);
      const y = THREE.MathUtils.lerp(center.y, p.y, fraction);
      addVertex(x, y, 0.017 * (1 - fraction * fraction));
    }
  }
  const n = boundary.length;
  for (let i = 0; i < n; i++) {
    const a = i + 1;
    const b = (i + 1) % n + 1;
    triangles.push(0, a, b, a, a + n, b + n, a, b + n, b);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

function ring(parent: THREE.Group, material: Part["material"], radius: number, tube: number, at: Position) {
  return part(parent, new THREE.TorusGeometry(radius, tube, 6, 36), material, at);
}

function disk(parent: THREE.Group, material: Part["material"], radius: number, depth: number, at: Position, segments = 32) {
  const geometry = new THREE.CylinderGeometry(radius, radius, depth, segments).rotateX(Math.PI / 2);
  return part(parent, geometry, material, at);
}

function surfaceOfRevolution(profile: Point[]) {
  return new THREE.LatheGeometry(profile.map(([r, z]) => new THREE.Vector2(r, z)), 48).rotateX(Math.PI / 2);
}

function createSpareCoverTexture() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  // Neutral tones multiply the selected paint; the offset edges read as stamped lettering.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = 'italic 900 121px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#777777";
  ctx.fillText("Jimny", 260, 88);
  ctx.fillStyle = "#eeeeee";
  ctx.fillText("Jimny", 256, 82);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function heartPoints(scale: number, steps = 12, ccw = true): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < steps; i++) {
    const t = ccw
      ? ((steps - i) / steps) * Math.PI * 2
      : (i / steps) * Math.PI * 2;
    const x = (16 * Math.pow(Math.sin(t), 3)) / 16 * scale;
    const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 * scale;
    pts.push(new THREE.Vector2(x, y));
  }
  return pts;
}

function heartShape(scale: number, holeScale = 0) {
  const shape = new THREE.Shape(heartPoints(scale, 14, true));
  if (holeScale > 0) {
    shape.holes.push(new THREE.Path(heartPoints(holeScale, 12, false)));
  }
  return shape;
}

function materials() {
  const glass = finish("window glass", 0x303b40, 0.16, 0.26);
  glass.transparent = true;
  glass.opacity = 0.86;
  glass.vertexColors = true;
  glass.side = THREE.DoubleSide;
  glass.depthWrite = false;
  const spareCoverMap = createSpareCoverTexture();
  const spareLogo = new THREE.MeshStandardMaterial({
    name: "spare cover jimny logo",
    color: 0xffffff,
    map: spareCoverMap,
    roughness: 0.36,
    metalness: 0.22,
  });
  return {
    paint: finish("paint", 0x455238, 0.36, 0.22),
    roofPaint: finish("roof paint", 0x455238, 0.36, 0.22),
    glass,
    trim: finish("textured charcoal", 0x303436, 0.68),
    edge: finish("molded edges", 0x44494a, 0.5, 0.06),
    black: finish("black recesses", 0x121618, 0.76),
    tire: finish("rubber", 0x25282a, 0.88),
    tread: finish("tire shoulder", 0x292c2d, 0.89),
    alloy: finish("graphite alloy", 0x6a7072, 0.34, 0.55),
    chrome: finish("brushed silver", 0xc4cbd0, 0.24, 0.63),
    lens: finish("headlight glass", 0xdce9eb, 0.15, 0.30),
    amber: finish("amber lenses", 0xf79a32, 0.31, 0.16),
    red: finish("red lenses", 0xb93037, 0.27, 0.19),
    spareLogo,
    heartPink: finish("pastel pink alloy", 0xf27da8, 0.22, 0.36),
    heartDeepPink: finish("rose berry alloy", 0xd93e7a, 0.20, 0.42),
    heartPearl: finish("pearl blush alloy", 0xfff4f8, 0.18, 0.32),
    heartRoseChrome: finish("rose chrome", 0xf9bfd4, 0.16, 0.68),
  };
}
type Finishes = ReturnType<typeof materials>;

function addTireShell(wheel: THREE.Group, m: Finishes) {
  const tire = surfaceOfRevolution([
    [0.182, -0.091], [0.255, -0.109], [0.304, -0.105], [0.327, -0.088],
    [0.341, -0.064], [0.345, -0.036], [0.345, 0.036], [0.341, 0.064],
    [0.327, 0.088], [0.304, 0.105], [0.255, 0.109], [0.182, 0.091], [0.182, -0.091],
  ]);
  part(wheel, tire, m.tire);
  ring(wheel, m.tread, 0.279, 0.003, [0, 0, 0.108]);
  ring(wheel, m.tread, 0.303, 0.0035, [0, 0, 0.105]);
  const treadGeometry = new THREE.BoxGeometry(0.026, 0.009, 0.074);
  for (let i = 0; i < 38; i++) {
    for (const side of [-1, 1]) {
      const angle = (i + side * 0.18) * Math.PI * 2 / 38;
      const tread = part(wheel, treadGeometry, m.tread, [-0.34 * Math.sin(angle), 0.34 * Math.cos(angle), side * 0.047]);
      tread.rotation.order = "ZXY";
      tread.rotation.set(-side * 0.10, side * 0.21, angle);
    }
  }
}

function makeWheel(m: Finishes, spare = false) {
  const wheel = new THREE.Group();
  if (spare) {
    // Taiwan 2026 hard cover, with a narrow black mounting lip behind painted shell.
    part(wheel, surfaceOfRevolution([[0.307, -0.08], [0.339, -0.076], [0.349, -0.051], [0.347, 0.021]]), m.tire);
    part(wheel, surfaceOfRevolution([[0.346, -0.038], [0.354, -0.018], [0.354, 0.067],
      [0.348, 0.101], [0.325, 0.129], [0.307, 0.137], [0.290, 0.135], [0.279, 0.127], [0, 0.127]]), m.paint);
    const surround = roundedPath([[-0.215, -0.051], [0.232, -0.051], [0.250, 0.077], [-0.184, 0.077]], 0.018);
    part(wheel, extrude(surround, 0.010, 0.003), m.paint, [0, 0, 0.128]);
    part(wheel, new THREE.PlaneGeometry(0.371, 0.113), m.spareLogo, [0.019, 0.012, 0.142]);
    for (const [width, y] of [[0.348, -0.119], [0.225, -0.182]]) {
      box(wheel, m.paint, [width, 0.021, 0.013], [0.011, y, 0.130], 0.006);
    }
    return wheel;
  }
  addTireShell(wheel, m);
  // Backing plate and hub are also visible between the wheels and chassis.
  disk(wheel, m.trim, 0.200, 0.024, [0, 0, -0.082]);
  disk(wheel, m.edge, 0.129, 0.019, [0, 0, -0.100]);
  disk(wheel, m.black, 0.068, 0.035, [0, 0, -0.114]);
  disk(wheel, m.black, 0.195, 0.11, [0, 0, 0.014]);
  disk(wheel, m.edge, 0.142, 0.012, [0, 0, 0.077]);
  part(wheel, surfaceOfRevolution([
    [0.188, 0.055], [0.196, 0.098], [0.193, 0.110], [0.183, 0.114], [0.171, 0.107], [0.165, 0.080],
  ]), m.alloy);
  const spoke = roundedPath([
    [-0.039, 0.039], [-0.042, 0.086], [-0.061, 0.151], [-0.059, 0.177],
    [-0.031, 0.178], [-0.015, 0.113], [0.010, 0.106], [0.034, 0.175],
    [0.060, 0.173], [0.062, 0.155], [0.039, 0.085], [0.038, 0.040],
  ], 0.006);
  const spokeGeometry = extrude(spoke, 0.013, 0.0027);
  const vertices = spokeGeometry.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) {
    const radius = vertices.getY(i);
    vertices.setZ(i, vertices.getZ(i) + 0.021 * THREE.MathUtils.smoothstep(radius, 0.063, 0.170));
  }
  spokeGeometry.computeVertexNormals();
  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 2 / 5;
    part(wheel, spokeGeometry, m.alloy, [0, 0, 0.076]).rotation.z = angle;
    const x = 0.069 * Math.sin(angle), y = 0.069 * Math.cos(angle);
    disk(wheel, m.black, 0.018, 0.006, [x, y, 0.092], 10);
    disk(wheel, m.chrome, 0.0115, 0.014, [x, y, 0.098], 6);
  }
  disk(wheel, m.black, 0.055, 0.018, [0, 0, 0.103]);
  disk(wheel, m.trim, 0.044, 0.014, [0, 0, 0.117]);
  return wheel;
}

/** Custom multi-heart alloy wheel inspired by JDM/4x4 heart-cutout rims (31 sculpted 3D hearts per wheel). */
function makeHeartWheel(m: Finishes) {
  const wheel = new THREE.Group();
  addTireShell(wheel, m);
  // Inner backing & dark barrel for sharp heart silhouette contrast.
  disk(wheel, m.trim, 0.200, 0.024, [0, 0, -0.082]);
  disk(wheel, m.edge, 0.129, 0.019, [0, 0, -0.100]);
  disk(wheel, m.black, 0.068, 0.035, [0, 0, -0.114]);
  disk(wheel, m.black, 0.195, 0.11, [0, 0, 0.014]);
  disk(wheel, m.trim, 0.140, 0.010, [0, 0, 0.072]);

  // Glossy pearl-blush deep-dish outer rim lip & rose-chrome accent ring.
  part(wheel, surfaceOfRevolution([
    [0.188, 0.055], [0.197, 0.098], [0.195, 0.112], [0.184, 0.116], [0.171, 0.109], [0.165, 0.080],
  ]), m.heartPearl);
  ring(wheel, m.heartRoseChrome, 0.172, 0.004, [0, 0, 0.111]);

  // 5 primary open-frame pastel pink heart spokes radiating from the hub (lightweight low-poly for 60-120fps).
  const mainHeart = extrude(heartShape(0.056, 0.031), 0.015, 0.002, 1, 1);
  // 5 medium nested pearl hearts tucked between the main spokes, each topped with an inner rose heart.
  const nestedPearlHeart = extrude(heartShape(0.024), 0.013, 0, 1, 1);
  const nestedRoseHeart = extrude(heartShape(0.013), 0.008, 0, 1, 1);
  // 10 mini beadlock hearts ringing the outer rim lip.
  const beadlockHeart = extrude(heartShape(0.0125), 0.008, 0, 1, 1);
  // 5 rose-chrome heart lug nuts around the hub.
  const lugHeart = extrude(heartShape(0.011), 0.010, 0, 1, 1);

  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const midAngle = angle + Math.PI / 5;

    // Primary open heart spoke pointing inward toward the hub.
    const spokeHolder = new THREE.Group();
    spokeHolder.rotation.z = angle;
    part(spokeHolder, mainHeart, m.heartPink, [0, 0.114, 0.095]);
    // Thin structural bridge tying each heart tip into the hub collar.
    box(spokeHolder, m.heartPink, [0.016, 0.044, 0.013], [0, 0.068, 0.101], 0.003);
    wheel.add(spokeHolder);

    // Secondary nested double-heart between spokes.
    const midHolder = new THREE.Group();
    midHolder.rotation.z = midAngle;
    part(midHolder, nestedPearlHeart, m.heartPearl, [0, 0.130, 0.095]);
    part(midHolder, nestedRoseHeart, m.heartDeepPink, [0, 0.130, 0.106]);
    box(midHolder, m.heartRoseChrome, [0.010, 0.038, 0.010], [0, 0.156, 0.098], 0.002);
    wheel.add(midHolder);

    // Heart-shaped lug nut.
    const lugHolder = new THREE.Group();
    lugHolder.rotation.z = angle;
    part(lugHolder, lugHeart, m.heartRoseChrome, [0, 0.042, 0.112]);
    wheel.add(lugHolder);
  }

  // 10 mini beadlock hearts evenly spaced around the outer lip.
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI * 2) / 10;
    const lipHolder = new THREE.Group();
    lipHolder.rotation.z = angle;
    part(lipHolder, beadlockHeart, m.heartDeepPink, [0, 0.184, 0.112]);
    wheel.add(lipHolder);
  }

  // Glossy pearl center cap with a raised deep-rose heart emblem.
  disk(wheel, m.heartPearl, 0.058, 0.016, [0, 0, 0.106]);
  ring(wheel, m.heartRoseChrome, 0.035, 0.003, [0, 0, 0.115]);
  const centerHeart = extrude(heartShape(0.023), 0.009, 0.0018);
  part(wheel, centerHeart, m.heartDeepPink, [0, 0.002, 0.114]);

  return wheel;
}

const axlePositions = [-1.16, 1.09];
const archOuter: Point[] = [[-0.475, 0.46], [-0.455, 0.651], [-0.316, 0.829], [-0.239, 0.864],
  [0.239, 0.864], [0.316, 0.829], [0.455, 0.651], [0.475, 0.46]];
const archInner: Point[] = [[-0.394, 0.445], [-0.378, 0.605], [-0.274, 0.746], [-0.215, 0.771],
  [0.215, 0.771], [0.274, 0.746], [0.378, 0.605], [0.394, 0.445]];

function body(group: THREE.Group, axles: THREE.Group, stockWheels: THREE.Group, heartWheels: THREE.Group, m: Finishes) {
  const outline: Point[] = [[-1.635, 1.048], [-1.60, 1.10], [0.72, 1.10], [1.59, 1.064],
    [1.63, 1.03], [1.63, 0.584], [1.49, 0.548]];
  for (const axle of [...axlePositions].reverse()) {
    for (const [z, y] of [...archInner].reverse()) outline.push([axle + z, y + 0.035]);
  }
  outline.push([-1.635, 0.528]);
  part(group, atSide(sideProfile(outline, 0.026), -0.726, 1.452, 0, 0.011), m.paint);
  box(group, m.black, [1.15, 0.18, 2.79], [0, 0.487, -0.04], 0.047);
  const rim = makeWheel(m);
  rim.position.y = 0.347;
  const heartRim = makeHeartWheel(m);
  heartRim.position.y = 0.347;
  for (const axle of axlePositions) {
    rod(axles, m.black, [-0.70, 0.344, axle], [0.70, 0.344, axle], 0.052);
    const differential = part(axles, new THREE.SphereGeometry(0.112, 16, 10), m.trim, [0.06, 0.344, axle]);
    differential.scale.set(1.3, 0.88, 1.05);
    for (const side of [-1, 1]) {
      const wheel = rim.clone();
      wheel.position.set(side * 0.713, 0.347, axle);
      wheel.rotation.y = side * Math.PI / 2;
      stockWheels.add(wheel);

      const customWheel = heartRim.clone();
      customWheel.position.set(side * 0.713, 0.347, axle);
      customWheel.rotation.y = side * Math.PI / 2;
      heartWheels.add(customWheel);

      // The liner turns inward from the flared wheel opening and hides the body behind the tyre.
      const liner = archInner.map(([z, y]): Point => [axle + z, y + 0.014]);
      const tub = [...liner, ...[...liner].reverse().map(([z,y]): Point => [z, y + 0.043])];
      part(group, atSide(sideProfile(tub, 0.014), side > 0 ? 0.541 : -0.757, 0.216), m.black);
      const back = sideProfile([...liner, [axle + 0.39, 0.447], [axle - 0.39, 0.447]], 0.011);
      part(group, atSide(back, side > 0 ? 0.529 : -0.542, 0.013), m.black);
      const flare: Point[] = [...archOuter, ...[...archInner].reverse()].map(([z, y]) => [z + axle, y]);
      part(group, atSide(sideProfile(flare, 0.034), side > 0 ? 0.706 : -0.818, 0.112, 0, 0.014), m.trim);
    }
  }
  for (const side of [-1, 1]) {
    // Folded lower skin between the flares creates the rocker highlight.
    const fold: Point[] = [[0.734, 0.516], [0.754, 0.545], [0.754, 0.565],
      [0.739, 0.594], [0.739, 0.650], [0.750, 0.673], [0.737, 0.695], [0.731, 0.695], [0.731, 0.516]];
    const profile = roundedPath(fold.map(([x, y]) => [x * side, y]), 0.004);
    part(group, extrude(profile, 1.315, 0.002), m.paint, [0, 0, -0.693]);
    box(group, m.trim, [0.082, 0.080, 1.42], [side * 0.751, 0.487, -0.04], 0.020);
    box(group, m.edge, [0.007, 0.012, 1.34], [side * 0.794, 0.492, -0.04], 0.003);
  }

  // The bonnet is crowned across its width and dips at the wings.
  const crossSection: Point[] = [[-0.716, 0], [-0.719, 0.020], [-0.68, 0.042],
    [-0.54, 0.053], [-0.485, 0.046], [-0.41, 0.053], [0, 0.065],
    [0.41, 0.053], [0.485, 0.046], [0.54, 0.053], [0.68, 0.042], [0.719, 0.020], [0.716, 0]];
  const hood = extrude(roundedPath(crossSection, 0.012), 0.94, 0.006);
  const hoodMesh = part(group, hood, m.paint, [0, 1.085, 0.672]);
  hoodMesh.rotation.x = 0.03;
  for (const side of [-1, 1]) {
    rod(group, m.black, [side * 0.731, 1.084, 0.674], [side * 0.731, 1.056, 1.563], 0.004);
    const marker = new THREE.CylinderGeometry(0.024, 0.024, 0.009, 16).rotateZ(Math.PI / 2);
    const indicator = part(group, marker, m.amber, [side * 0.742, 0.970, 0.903]);
    indicator.scale.z = 1.40;
  }
  // Right-rear (-X) fuel filler door seam (authentic JB74 passenger-side placement on LHD Taiwan Jimny, cleanly above the rear flare).
  const fuelX = -0.739;
  rod(group, m.trim, [fuelX, 0.89, -0.76], [fuelX, 1.03, -0.76], 0.003);
  rod(group, m.trim, [fuelX, 0.89, -0.92], [fuelX, 1.03, -0.92], 0.003);
  rod(group, m.trim, [fuelX, 1.03, -0.76], [fuelX, 1.03, -0.92], 0.003);
  rod(group, m.trim, [fuelX, 0.89, -0.76], [fuelX, 0.89, -0.92], 0.003);
}

function cabin(group: THREE.Group, m: Finishes) {
  const exterior: Point[] = [[-1.60, 1.078], [-1.53, 1.639], [-1.485, 1.678],
    [0.412, 1.678], [0.476, 1.636], [0.714, 1.106], [0.702, 1.078]];
  const frontWindow: Point[] = [[-0.452, 1.135], [0.35, 1.135], [0.406, 1.119], [0.615, 1.119],
    [0.402, 1.599], [0.353, 1.625], [-0.449, 1.625]];
  const rearWindow: Point[] = [[-1.488, 1.145], [-0.547, 1.145], [-0.548, 1.619], [-1.434, 1.619]];

  // Paint, gaskets and glass share the same cutouts, so the cabin stays hollow.
  const lean = 0.096;
  for (const side of [-1, 1]) {
    const frame = sideProfile(exterior, 0.035);
    const frameX = side > 0 ? 0.705 : -0.730;
    for (const window of [frontWindow, rearWindow]) {
      frame.holes.push(sideProfile(window, 0.043));
      const inner = inset(window, 0.973, 0.949);
      const gasket = sideProfile(window, 0.043);
      gasket.holes.push(sideProfile(inner, 0.038));
      part(group, atSide(gasket, side > 0 ? 0.713 : -0.724, 0.011, side * lean), m.black);
      const pane = glazing(sideProfile(inner, 0.038), (u, y, bow) =>
        [side * (0.717 - (y - 1.08) * lean + bow), y, -u]);
      part(group, pane, m.glass);
    }
    part(group, atSide(frame, frameX, 0.025, side * lean, 0.003), m.paint);

    const doorEdge: Point[] = [[0.624, 1.105], [0.588, 1.058], [0.582, 0.771], [0.515, 0.551],
      [0.477, 0.532], [-0.450, 0.532], [-0.495, 0.573], [-0.495, 1.075], [-0.493, 1.653]];
    const doorX = (y: number) => side * ((y < 0.70 ? 0.752 : 0.738) - Math.max(0, y - 1.085) * lean);
    for (let i = 1; i < doorEdge.length; i++) {
      const [z0, y0] = doorEdge[i - 1];
      const [z1, y1] = doorEdge[i];
      rod(group, m.trim, [doorX(y0), y0, z0], [doorX(y1), y1, z1], 0.0037);
    }
    box(group, m.trim, [0.016, 0.049, 0.122], [side * 0.739, 1.012, -0.324], 0.013);
    box(group, m.paint, [0.030, 0.026, 0.116], [side * 0.751, 1.026, -0.324], 0.009);

    rod(group, m.trim, [side * 0.713, 1.15, 0.543], [side * 0.831, 1.202, 0.526], 0.028);
    box(group, m.black, [0.167, 0.163, 0.112], [side * 0.849, 1.247, 0.518], 0.030);
    box(group, m.alloy, [0.143, 0.137, 0.009], [side * 0.849, 1.247, 0.461], 0.014);
  }
  const windowPanel = (front: boolean) => {
    const bottom = front ? 1.139 : 1.106;
    const lowerZ = front ? 0.694 : -1.605;
    const slope = front ? -0.459 : 0.128;
    const outer: Point[] = [[-0.725, bottom], [0.725, bottom], [0.667, 1.667], [-0.667, 1.667]];
    const opening: Point[] = [[-0.669, bottom + 0.035], [0.669, bottom + 0.035], [0.627, 1.625], [-0.627, 1.625]];
    const frame = roundedPath(outer, 0.028);
    frame.holes.push(roundedPath(opening, 0.036));
    const inner = inset(opening, 0.982, 0.956);
    const gasket = roundedPath(opening, 0.036);
    gasket.holes.push(roundedPath(inner, 0.030));
    function panel(shape: THREE.Shape, material: Part["material"], depth: number, offset: number) {
      const geometry = extrude(shape, depth);
      geometry.applyMatrix4(new THREE.Matrix4().set(
        1, 0, 0, 0, 0, 1, 0, 0, 0, slope, 1, lowerZ - slope * bottom + offset, 0, 0, 0, 1,
      ));
      part(group, geometry, material);
    }
    panel(frame, m.paint, 0.018, -0.009);
    panel(gasket, m.black, 0.010, -0.005);
    const pane = glazing(roundedPath(inner, 0.030), (x, y, bow) =>
      [x, y, lowerZ + slope * (y - bottom) + (front ? bow : -bow)]);
    part(group, pane, m.glass);
    if (front) {
      // Taiwan LHD windshield wipers: pivots on driver (+X) side of each arm, sweeping driver A-pillar & resting toward passenger (-X).
      for (const x of [-0.31, 0.28]) {
        const paneZ = (y: number) => lowerZ + slope * (y - bottom) + 0.013;
        rod(group, m.black, [x + 0.135, bottom + 0.026, paneZ(bottom + 0.026)], [x - 0.050, bottom + 0.077, paneZ(bottom + 0.077)], 0.007);
        rod(group, m.trim, [x - 0.209, bottom + 0.089, paneZ(bottom + 0.089)], [x + 0.115, bottom + 0.066, paneZ(bottom + 0.066)], 0.009);
      }
    } else {
      rod(group, m.trim, [-0.34, 1.192, -1.616], [0.16, 1.177, -1.621], 0.008);
    }
  };
  windowPanel(true);
  windowPanel(false);

  box(group, m.black, [1.426, 0.029, 2.046], [0, 1.667, -0.528], 0.012);
  box(group, m.roofPaint, [1.424, 0.072, 2.057], [0, 1.693, -0.528], 0.034);
  for (const x of [-0.455, -0.228, 0, 0.228, 0.455]) {
    box(group, m.roofPaint, [0.057, 0.011, 1.60], [x, 1.730, -0.548], 0.005);
  }
  // Short whip at the rear passenger-side roof edge, outboard of the rack.
  box(group, m.black, [0.034, 0.020, 0.055], [-0.668, 1.730, -1.353], 0.007);
  rod(group, m.black, [-0.668, 1.739, -1.353], [-0.668, 1.900, -1.436], 0.0045);

  // Lightweight batched Taiwan LHD interior silhouette visible through windows (+X is driver left, -X is passenger right).
  box(group, m.trim, [1.357, 0.124, 0.347], [0, 1.117, 0.469], 0.049);
  box(group, m.black, [0.350, 0.089, 0.144], [0.365, 1.186, 0.449], 0.034); // LHD instrument cluster on LEFT (+X)
  box(group, m.black, [0.250, 0.145, 0.024], [0, 1.220, 0.345], 0.011); // 2026 9-inch center touchscreen
  rod(group, m.black, [-0.50, 1.11, 0.29], [-0.18, 1.11, 0.29], 0.016); // Passenger grab handle on RIGHT (-X)
  box(group, m.black, [0.16, 0.052, 0.075], [0, 1.59, 0.45], 0.01); // DSBS II camera & mirror mount
  box(group, m.black, [1.37, 0.016, 2.057], [0, 1.104, -0.533], 0.006);
  const seatProfile = roundedPath([[-0.20, -0.14], [0.20, -0.14], [0.196, 0.056],
    [0.143, 0.153], [0.095, 0.17], [-0.095, 0.17], [-0.143, 0.153], [-0.196, 0.056]], 0.028);
  const seatGeometry = extrude(seatProfile, 0.083, 0.018);
  const headrest = roundedPath([[-0.091, -0.060], [0.091, -0.060], [0.107, 0.011],
    [0.088, 0.070], [0.044, 0.079], [-0.044, 0.079], [-0.088, 0.070], [-0.107, 0.011]], 0.020);
  const headrestGeometry = extrude(headrest, 0.065, 0.013);
  for (const x of [-0.364, 0.364]) {
    for (const z of [-0.115, -1.05]) {
      const seat = part(group, seatGeometry, m.trim, [x, 1.129, z]);
      seat.rotation.x = -0.10;
      const pad = part(group, headrestGeometry, m.black, [x, 1.343, z - 0.017]);
      pad.rotation.x = -0.10;
    }
  }
  // LHD steering wheel on LEFT (+X) tilted ergonomically toward driver.
  const steering = ring(group, m.black, 0.128, 0.014, [0.365, 1.182, 0.329]);
  steering.rotation.x = 0.28;
  rod(group, m.black, [0.365, 1.182, 0.331], [0.365, 1.145, 0.462], 0.033);
  box(group, m.trim, [0.095, 0.071, 0.030], [0.365, 1.182, 0.326], 0.014);
  for (const side of [-1, 1]) {
    rod(group, m.black, [0.365, 1.175, 0.329], [0.365 + side * 0.105, 1.192, 0.325], 0.009);
  }
}

function front(group: THREE.Group, stockLights: THREE.Group, m: Finishes) {
  function panel(points: Point[], material: Part["material"], depth: number, z: number, rounding: number, bevel = 0) {
    return part(group, extrude(roundedPath(points, rounding), depth, bevel), material, [0, 0, z]);
  }
  const grille: Point[] = [[-0.727, 1.047], [0.727, 1.047], [0.723, 0.864], [0.617, 0.814],
    [0.523, 0.800], [-0.523, 0.800], [-0.617, 0.814], [-0.723, 0.864]];
  // Painted lip between the five-slot grille and the central bumper beam.
  panel([[-0.724,0.887],[0.724,0.887],[0.716,0.812],[0.598,0.779],[-0.598,0.779],[-0.716,0.812]],
    m.paint,0.019,1.623,0.013,0.003);
  panel(grille, m.black, 0.020, 1.623, 0.033, 0.004);
  panel(inset(grille, 0.984, 0.930), m.trim, 0.010, 1.645, 0.029, 0.003);
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.148;
    box(group, m.edge, [0.108, 0.178, 0.009], [x, 0.934, 1.659], 0.004);
    const slot = roundedPath([[-0.043, -0.077], [0.043, -0.077], [0.045, 0.077], [-0.045, 0.077]], 0.018);
    part(group, extrude(slot, 0.008), m.black, [x, 0.934, 1.664]);
    if (i !== 0) {
      for (let row = -2; row <= 2; row++) {
        const y = 0.934 + row * 0.026;
        const outline: Point[] = [[-.036,0],[-.022,.013],[.022,.013],[.036,0],[.022,-.013],[-.022,-.013]];
        outline.forEach(([a,b], j) => {
          const [c,d] = outline[(j+1)%outline.length];
          rod(group, m.trim, [x+a,y+b,1.674], [x+c,y+d,1.674], .0023);
        });
      }
    }
  }

  // The faceted S badge is modeled in relief so it catches light as the car rotates.
  const badge: Point[] = [[-0.23, 0.27], [0.24, -0.04], [0.34, 0.02], [-0.49, 0.58], [-0.29, 0.68],
    [0, 0.91], [0.61, 0.49], [0.47, 0.40], [0.33, 0.40], [-0.11, 0.69], [-0.17, 0.65],
    [0.63, 0.11], [0.38, -0.04], [0.04, -0.32], [-0.58, 0.10], [-0.44, 0.19], [-0.32, 0.19]];
  const emblem = roundedPath(badge.map(([x, y]) => [x * 0.090, (y - 0.29) * 0.090]), 0.001);
  part(group, extrude(emblem, 0.005, 0.001), m.chrome, [0, 0.935, 1.677]);

  // Factory Taiwan Suzuki Jimny LED projector headlamps (chrome stepped reflector + central convex LED projector lens + 6 o'clock position lamp + bumper headlamp washers).
  const stockOptic = finish("projector lens", 0xb7c5c6, 0.11, 0.47);
  const stockChrome = finish("reflector facets", 0xced5d5, 0.19, 0.8);
  const stockLensDome = surfaceOfRevolution([[0.043, 0], [0.039, 0.010], [0.026, 0.020], [0, 0.024]]);
  for (const side of [-1, 1]) {
    const x = side * 0.508;
    disk(group, m.black, 0.114, 0.014, [x, 0.933, 1.658]);
    // The factory unit has a bright faceted lower reflector below a single projector.
    disk(stockLights, m.alloy, 0.103, 0.012, [x, 0.933, 1.665]);
    ring(stockLights, stockChrome, 0.098, 0.004, [x, 0.933, 1.680]);
    const cup = surfaceOfRevolution([[0.093, 0.012], [0.083, 0.004], [0.060, -0.001], [0.025, -0.007], [0.001, -0.008]]);
    part(stockLights, cup, stockChrome, [x, 0.933, 1.676]);
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (1.02 + i * 0.096);
      rod(stockLights, stockChrome, [x + 0.056 * Math.cos(a), 0.933 + 0.056 * Math.sin(a), 1.677], [x + 0.090 * Math.cos(a), 0.933 + 0.090 * Math.sin(a), 1.691], 0.0026);
    }
    disk(stockLights, m.black, 0.054, 0.008, [x, 0.948, 1.685]);
    ring(stockLights, stockChrome, 0.048, 0.006, [x, 0.948, 1.692]);
    part(stockLights, stockLensDome, stockOptic, [x, 0.948, 1.690]);
    box(stockLights, m.lens, [0.048, 0.009, 0.004], [x, 0.950, 1.713], 0.002);
    // Outer amber turn signal lamp.
    disk(group, m.black, 0.044, 0.012, [side * 0.652, 0.983, 1.657]);
    disk(group, m.amber, 0.035, 0.013, [side * 0.652, 0.983, 1.666]);
    // Factory headlamp washer nozzle on the top edge of the front bumper below each headlamp.
    box(group, m.trim, [0.034, 0.018, 0.030], [x, 0.788, 1.675], 0.005);
    box(group, m.black, [0.014, 0.008, 0.010], [x, 0.793, 1.688], 0.002);
  }

  const bumper: Point[] = [[-0.795, 0.777], [0.795, 0.777], [0.808, 0.687], [0.774, 0.555],
    [0.590, 0.469], [0.421, 0.452], [-0.421, 0.452], [-0.590, 0.469], [-0.774, 0.555], [-0.808, 0.687]];
  panel(bumper, m.trim, 0.195, 1.493, 0.034, 0.018);
  for (const side of [-1, 1]) {
    const endCap = sideProfile([[1.464, 0.748], [1.655, 0.766], [1.655, 0.553],
      [1.558, 0.529], [1.544, 0.636]], 0.019);
    part(group, atSide(endCap, side > 0 ? 0.718 : -0.803, 0.085, 0, 0.007), m.trim);
  }
  const intake: Point[] = [[-0.465, 0.730], [0.465, 0.730], [0.445, 0.627], [0.411, 0.609], [-0.411, 0.609], [-0.445, 0.627]];
  panel(intake, m.black, 0.009, 1.706, 0.014);
  box(group, m.edge, [0.883, 0.009, 0.008], [0, 0.668, 1.716]);
  for (const x of [-0.30, -0.15, 0, 0.15, 0.30]) box(group, m.trim, [0.009, 0.104, 0.007], [x, 0.667, 1.713]);
  // 2026 Jimny front bumper millimeter-wave radar cover (DSBS II / ACC) above the intake center.
  box(group, m.black, [0.138, 0.052, 0.018], [0, 0.742, 1.708], 0.006);
  for (const side of [-1, 1]) {
    const pocket: Point[] = [[-0.132, 0.078], [0.123, 0.078], [0.115, -0.033],
      [0.091, -0.069], [-0.108, -0.071], [-0.136, -0.053]];
    panel(pocket.map(([u, v]) => [side * (0.636 + u), 0.657 + v]), m.black, 0.012, 1.695, 0.019, 0.003);
    disk(group, m.trim, 0.064, 0.014, [side * 0.641, 0.657, 1.711]);
    ring(group, m.chrome, 0.040, 0.004, [side * 0.641, 0.657, 1.721]);
    disk(group, m.lens, 0.035, 0.010, [side * 0.641, 0.657, 1.721]);
    disk(group, m.black, 0.012, 0.005, [side * 0.706, 0.563, 1.707], 14);
    const skid: Point[] = [[0.21, 0.46], [0.53, 0.471], [0.477, 0.513], [0.437, 0.575],
      [0.399, 0.585], [0.281, 0.582], [0.247, 0.553]];
    panel(skid.map(([x, y]) => [side * x, y]), m.trim, 0.022, 1.699, 0.019, 0.005);
    const insert: Point[] = [[0.33, 0.475], [0.487, 0.481], [0.440, 0.539], [0.409, 0.555], [0.348, 0.554]];
    panel(insert.map(([x, y]) => [side * x, y]), m.edge, 0.009, 1.719, 0.012);
    disk(group, m.black, 0.012, 0.004, [side * 0.367, 0.518, 1.730], 14);
  }

  box(group, m.black, [0.407, 0.098, 0.023], [0, 0.546, 1.721], 0.006);
  plateLettering(group, m, [0, 0.524, 1.735]);
}

function plateLettering(group: THREE.Group, m: Finishes, at: Position, rearFacing = false) {
  const letters = new THREE.Group();
  letters.position.set(...at);
  if (rearFacing) letters.rotation.y = Math.PI;
  group.add(letters);
  const glyphs: Point[][] = [
    [[0.05, 0.15], [0.22, 0], [0.70, 0], [0.90, 0.21], [0.90, 1]],
    [[0.5, 0], [0.5, 1]],
    [[0, 0], [0, 1], [0.5, 0.47], [1, 1], [1, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]],
    [[0, 1], [0.5, 0.50], [1, 1]], [[0.5, 0.50], [0.5, 0]],
  ];
  glyphs.forEach((glyph, index) => {
    const left = -0.136 + Math.min(index, 4) * 0.058;
    for (let i = 1; i < glyph.length; i++) {
      const toPlate = ([x, y]: Point): Position => [left + x * 0.042 + y * 0.006, y * 0.045, 0];
      rod(letters, m.lens, toPlate(glyph[i - 1]), toPlate(glyph[i]), 0.0036);
    }
  });
}

function rear(group: THREE.Group, m: Finishes) {
  box(group, m.trim, [1.604, 0.208, 0.178], [0, 0.595, -1.599], 0.035);
  for (const side of [-1, 1]) {
    box(group, m.black, [0.292, 0.106, 0.020], [side * 0.582, 0.604, -1.692], 0.009);
    box(group, m.red, [0.159, 0.080, 0.014], [side * 0.616, 0.607, -1.706], 0.006);
    box(group, m.lens, [0.105, 0.063, 0.014], [side * 0.515, 0.609, -1.710], 0.004);
    box(group, m.chrome, [0.005,0.061,0.004], [side*.510,.609,-1.719]);
    for (const dx of [-.032,-.024,-.016, .015,.023,.031]) {
      box(group, m.chrome, [.002,.056,.003], [side*(.516+dx),.609,-1.719]);
    }
    for (const x of [.375,.700]) disk(group, m.black,.011,.006,[side*x,.530,-1.689],14);
  }
  box(group, m.black, [0.366, 0.102, 0.020], [0, 0.594, -1.699], 0.006);
  plateLettering(group, m, [0, 0.573, -1.713], true);
  for (const x of [-0.625, 0.625]) rod(group, m.trim, [x, 0.726, -1.651], [x, 1.067, -1.651], 0.004);
  rod(group, m.trim, [-0.621, 0.718, -1.650], [0.621, 0.718, -1.650], 0.004);
  box(group, m.black, [0.135, 0.040, 0.025], [0.508, 1.034, -1.654], 0.008);
  box(group, m.paint, [0.081, 0.036, 0.032], [-0.613, 0.811, -1.656], 0.008);
  box(group, m.paint, [0.081, 0.036, 0.032], [-0.613, 1.052, -1.656], 0.008);
  const spare = makeWheel(m, true);
  spare.rotation.y = Math.PI;
  spare.position.set(0.019, 1.005, -1.753);
  group.add(spare);
  box(group, m.red, [0.18, 0.026, 0.020], [0, 1.636, -1.547], 0.007);
}

// Bake each assembly by finish. Options can then be hidden or moved as a
// whole without rebuilding geometry or changing another assembly's material.
function batchParts(source: THREE.Group, name: string) {
  const batches = new Map<Part["material"], THREE.BufferGeometry[]>();
  const sourceGeometries = new Set<THREE.BufferGeometry>();
  source.updateMatrixWorld(true);
  source.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const mesh = object as Part;
    sourceGeometries.add(mesh.geometry);
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    geometry.applyMatrix4(mesh.matrixWorld);
    const batch = batches.get(mesh.material);
    if (batch) batch.push(geometry);
    else batches.set(mesh.material, [geometry]);
  });

  const model = new THREE.Group();
  for (const [material, geometries] of batches) {
    const geometry = mergeGeometries(geometries);
    for (const g of geometries) g.dispose();
    const mesh = part(model, geometry, material);
    mesh.name = material.name;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
  }
  for (const g of sourceGeometries) g.dispose();
  model.name = name;
  return model;
}

function roofRack(group: THREE.Group, m: Finishes) {
  for (const side of [-1, 1]) {
    const x = side * 0.620;
    // Clamps wrap the factory rain gutter and carry the raised basket.
    for (const z of [-1.252, -0.526, 0.197]) {
      box(group, m.trim, [0.046, 0.064, 0.118], [side * 0.701, 1.697, z], 0.009);
      rod(group, m.edge, [side * 0.695, 1.712, z], [x, 1.806, z], 0.018);
      box(group, m.black, [0.108, 0.029, 0.104], [side * 0.658, 1.797, z], 0.010);
    }
    const rail: Position[] = [[x, 1.803, 0.398], [x, 1.843, 0.373], [x, 1.923, 0.218],
      [x, 1.923, -1.376], [x, 1.892, -1.433], [x, 1.805, -1.444]];
    for (let i = 1; i < rail.length; i++) rod(group, m.edge, rail[i - 1], rail[i], 0.019);
    box(group, m.trim, [0.047, 0.045, 1.859], [x, 1.802, -0.521], 0.010);
    for (const z of [-1.22, -0.71, -0.20, 0.15]) {
      rod(group, m.trim, [x, 1.803, z + 0.04], [x, 1.923, z], 0.012);
    }
  }
  for (const z of [-1.405, -1.187, -0.969, -0.751, -0.533, -0.315, -0.097, 0.121, 0.339]) {
    box(group, m.trim, [1.219, 0.030, 0.065], [0, 1.807, z], 0.005);
  }
  rod(group, m.edge, [-0.618, 1.916, -1.394], [0.618, 1.916, -1.394], 0.018);
  const fairing = box(group, m.trim, [1.221, 0.121, 0.022], [0, 1.851, 0.343], 0.009);
  fairing.rotation.x = -0.91;
  for (const x of [-0.551, -0.184, 0.184, 0.551]) {
    disk(group, m.alloy, 0.007, 0.007, [x, 1.850, 0.362], 8);
  }
}

function sideSteps(group: THREE.Group, m: Finishes) {
  for (const side of [-1, 1]) {
    // Extruding a perforated deck leaves the ground visible through each slot.
    const deck = roundedPath([[0.755, -0.556], [0.847, -0.586], [0.921, -0.488], [0.921, 0.519],
      [0.857, 0.617], [0.755, 0.581]].map(([x, z]) => [side * x, -z]), 0.017);
    for (let row = -4; row <= 4; row++) {
      const z = row * 0.113;
      for (const x of [0.801, 0.861]) {
        const slot: Point[] = [[x - 0.020, z - 0.032], [x + 0.020, z - 0.020],
          [x + 0.020, z + 0.032], [x - 0.020, z + 0.020]];
        deck.holes.push(roundedPath(slot.map(([a, b]) => [a * side, -b]), 0.008));
      }
    }
    const plate = extrude(deck, 0.019, 0.002).rotateX(-Math.PI / 2);
    part(group, plate, m.edge, [0, 0.373, -0.03]);
    const rail: Position[] = [[side * 0.749, 0.429, -0.656], [side * 0.891, 0.366, -0.596],
      [side * 0.920, 0.366, -0.516], [side * 0.920, 0.366, 0.485],
      [side * 0.891, 0.366, 0.564], [side * 0.749, 0.429, 0.627]];
    for (let i = 1; i < rail.length; i++) rod(group, m.trim, rail[i - 1], rail[i], 0.023);
    for (const z of [-0.475, 0.385]) {
      rod(group, m.trim, [side * 0.555, 0.454, z], [side * 0.892, 0.358, z], 0.025);
    }
  }
}

function rearLadder(group: THREE.Group, m: Finishes) {
  // Mounted on the RIGHT side when viewed from behind (-X, hinge side), because the Jimny tailgate opens from the left (+X handle).
  const columns = [-0.617, -0.357];
  const center = -0.487;
  for (const x of columns) {
    const rail: Position[] = [[x, 0.757, -1.659], [x, 0.758, -1.804], [x, 0.808, -1.849],
      [x, 1.522, -1.831], [x, 1.642, -1.779], [x, 1.663, -1.698], [x, 1.651, -1.543]];
    for (let i = 1; i < rail.length; i++) rod(group, m.edge, rail[i - 1], rail[i], 0.017);
    box(group, m.trim, [0.074, 0.068, 0.019], [x, 0.757, -1.648], 0.009);
    box(group, m.trim, [0.064, 0.032, 0.057], [x, 1.645, -1.550], 0.007);
  }
  for (const y of [0.816, 1.045, 1.274, 1.503]) {
    const z = -1.849 + (y - 0.808) * 0.025;
    box(group, m.trim, [0.264, 0.030, 0.049], [center, y, z], 0.007);
    for (const offset of [-0.09, -0.06, -0.03, 0, 0.03, 0.06, 0.09]) {
      box(group, m.alloy, [0.008, 0.005, 0.045], [center + offset, y + 0.016, z]);
    }
  }
}

function projectorLights(group: THREE.Group, m: Finishes) {
  const led = finish("projector running lights", 0xebf8fc, 0.23);
  led.emissive.setHex(0xd4efff);
  led.emissiveIntensity = 0.60;
  const optic = finish("projector optics", 0x4b7388, 0.13, 0.53);
  for (const x of [-0.508, 0.508]) {
    disk(group, m.edge, 0.103, 0.016, [x, 0.933, 1.669]);
    disk(group, m.black, 0.097, 0.012, [x, 0.933, 1.680]);
    const halo = new THREE.TorusGeometry(0.086, 0.0068, 8, 50, Math.PI * 1.72);
    part(group, halo, led, [x, 0.933, 1.692]).rotation.z = -Math.PI * 0.36;
    ring(group, m.alloy, 0.043, 0.007, [x, 0.940, 1.692]);
    const lens = surfaceOfRevolution([[0.039, 0], [0.036, 0.008], [0.022, 0.015], [0.001, 0.019]]);
    part(group, lens, optic, [x, 0.940, 1.691]);
    for (const offset of [-0.039, 0, 0.039]) {
      box(group, led, [0.026, 0.008, 0.007], [x + offset, 0.882, 1.692], 0.003);
    }
  }
}

const suspensionTravel = 0.188;
const twoInches = 0.0508;

function suspension(group: THREE.Group, m: Finishes) {
  // Heights are relative to each axle. Stretching the coils and dampers keeps
  // their upper mounts attached to the lifted frame.
  for (const axle of axlePositions) {
    for (const side of [-1, 1]) {
      const x = side * 0.483;
      const points: THREE.Vector3[] = [];
      for (let i = 0; i <= 64; i++) {
        const t = i / 64;
        const angle = t * Math.PI * 10;
        points.push(new THREE.Vector3(x + 0.034 * Math.cos(angle), t * suspensionTravel, axle + 0.034 * Math.sin(angle)));
      }
      part(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 64, 0.007, 6, false), m.trim);
      rod(group, m.alloy, [x, 0, axle], [x, suspensionTravel, axle], 0.014);
    }
  }
}

interface Assemblies {
  finishes: Finishes;
  sprung: THREE.Group;
  springs: THREE.Group;
  stockLights: THREE.Group;
  stockWheels: THREE.Group;
  heartWheels: THREE.Group;
  options: Record<Exclude<JimnyAccessoryId, "lift" | "heartWheels">, THREE.Group>;
}

const assemblies = new WeakMap<THREE.Group, Assemblies>();

/** Original three-door Taiwan LHD Jimny 2026 study, in meters. +Z faces forward, Y is up, +X is driver's left. */
export function createJimny() {
  const finishes = materials();
  const source = new THREE.Group();
  const axleParts = new THREE.Group();
  const stockWheelParts = new THREE.Group();
  const heartWheelParts = new THREE.Group();
  const stockLightParts = new THREE.Group();
  body(source, axleParts, stockWheelParts, heartWheelParts, finishes);
  cabin(source, finishes);
  front(source, stockLightParts, finishes);
  rear(source, finishes);

  function assembly(name: string, build: (group: THREE.Group, m: Finishes) => void) {
    const parts = new THREE.Group();
    build(parts, finishes);
    return batchParts(parts, name);
  }

  const sprung = batchParts(source, "sprung body");
  const springs = assembly("suspension", suspension);
  springs.position.y = 0.344;
  const stockLights = batchParts(stockLightParts, "factory headlamps");
  sprung.add(stockLights);
  const options = {
    rack: assembly("roof basket", roofRack),
    steps: assembly("side steps", sideSteps),
    lights: assembly("projector headlamps", projectorLights),
    ladder: assembly("tailgate ladder", rearLadder),
  };
  for (const option of Object.values(options)) {
    option.visible = false;
    sprung.add(option);
  }

  const axles = batchParts(axleParts, "axles");
  const stockWheels = batchParts(stockWheelParts, "factory wheels");
  const heartWheels = batchParts(heartWheelParts, "custom heart wheels");
  heartWheels.visible = false;

  const model = new THREE.Group();
  model.name = "Jimny";
  model.add(sprung, axles, stockWheels, heartWheels, springs);
  assemblies.set(model, {
    finishes,
    sprung,
    springs,
    stockLights,
    stockWheels,
    heartWheels,
    options,
  });
  return model;
}

/** Update existing meshes. Wheels and axle centers stay on their original datum. */
export function configureJimny(
  model: THREE.Group,
  paint: { hex: string; secondaryHex?: string; custom?: boolean },
  accessories: ReadonlySet<JimnyAccessoryId>,
) {
  const parts = assemblies.get(model);
  if (!parts) throw new Error("Expected a model returned by createJimny");
  parts.finishes.paint.color.set(paint.hex);
  parts.finishes.spareLogo.color.copy(parts.finishes.paint.color);
  parts.finishes.roofPaint.color.set(paint.secondaryHex ?? paint.hex);
  parts.finishes.paint.roughness = paint.custom ? 0.24 : 0.36;
  parts.finishes.roofPaint.roughness = paint.custom ? 0.24 : 0.36;
  parts.finishes.spareLogo.roughness = parts.finishes.paint.roughness;
  const lift = accessories.has("lift") ? twoInches : 0;
  parts.sprung.position.y = lift;
  parts.springs.scale.y = (suspensionTravel + lift) / suspensionTravel;
  parts.stockLights.visible = !accessories.has("lights");
  const useHearts = accessories.has("heartWheels");
  parts.stockWheels.visible = !useHearts;
  parts.heartWheels.visible = useHearts;
  for (const id of ["rack", "steps", "lights", "ladder"] as const) {
    parts.options[id].visible = accessories.has(id);
  }
}
