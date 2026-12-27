import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeParts } from "./mergeParts";

export type Point = [number, number];
export type Position = [number, number, number];
export type Part = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

export function finish(name: string, color: number, roughness: number, metalness = 0) {
  return new THREE.MeshStandardMaterial({ name, color, roughness, metalness });
}

export function roundedPath(points: Point[], radius: number) {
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

export function extrude(shape: THREE.Shape, depth: number, bevel = 0, bevelSegments = 2, curveSegments = 6) {
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments,
    curveSegments,
  });
}

export function part(
  parent: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: Part["material"],
  at: Position = [0, 0, 0],
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  parent.add(mesh);
  return mesh;
}

export function box(parent: THREE.Group, material: Part["material"], size: Position, at: Position, radius = 0) {
  const geometry = radius ? new RoundedBoxGeometry(...size, 2, radius) : new THREE.BoxGeometry(...size);
  return part(parent, geometry, material, at);
}

export function rod(
  parent: THREE.Group,
  material: Part["material"],
  start: Position,
  end: Position,
  radius: number,
  segments = 10,
) {
  const direction = new THREE.Vector3(...end).sub(new THREE.Vector3(...start));
  const len = direction.length();
  if (len < 1e-5) return new THREE.Mesh();
  const geometry = new THREE.CylinderGeometry(radius, radius, len, segments);
  const mesh = part(parent, geometry, material);
  mesh.position.set(...start).addScaledVector(direction, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

export function ring(parent: THREE.Group, material: Part["material"], radius: number, tube: number, at: Position) {
  return part(parent, new THREE.TorusGeometry(radius, tube, 8, 32), material, at);
}

export function disk(
  parent: THREE.Group,
  material: Part["material"],
  radius: number,
  depth: number,
  at: Position,
  segments = 24,
) {
  const geometry = new THREE.CylinderGeometry(radius, radius, depth, segments).rotateX(Math.PI / 2);
  return part(parent, geometry, material, at);
}

export function surfaceOfRevolution(profile: Point[], segments = 36) {
  return new THREE.LatheGeometry(
    profile.map(([r, z]) => new THREE.Vector2(r, z)),
    segments,
  ).rotateX(Math.PI / 2);
}

/**
 * Automotive cross-section lofted shell generator.
 * Each station specifies z (ordered rear -> front, ascending) and a symmetric right-half loop
 * of [halfWidth, y] pairs starting at bottom-center (halfWidth = 0) and ending at top-center (halfWidth = 0).
 * Produces smooth tapered noses, rounded corners, sculpted shoulders, and authentic automotive highlights!
 */
export interface LoftStation {
  z: number;
  profile: Point[]; // [halfWidth >= 0, y] from bottom-center up right side to top-center
}

export function loftShell(stations: LoftStation[], smooth = true): THREE.BufferGeometry {
  // Expand each half-profile into a closed full-perimeter ring:
  // bottom-center -> right side ascending -> top-center -> left side descending
  const halfLen = stations[0].profile.length;
  const ringLen = halfLen * 2 - 2; // excludes duplicate bottom-center & top-center
  const positions: number[] = [];
  const indices: number[] = [];

  for (const st of stations) {
    // Right side including bottom-center (0) and top-center (halfLen - 1)
    for (let i = 0; i < halfLen; i++) {
      const [hw, y] = st.profile[i];
      positions.push(hw, y, st.z);
    }
    // Left side descending (excluding top-center and bottom-center)
    for (let i = halfLen - 2; i >= 1; i--) {
      const [hw, y] = st.profile[i];
      positions.push(-hw, y, st.z);
    }
  }

  for (let s = 0; s < stations.length - 1; s++) {
    const a0 = s * ringLen;
    const b0 = (s + 1) * ringLen;
    for (let i = 0; i < ringLen; i++) {
      const next = (i + 1) % ringLen;
      const a = a0 + i;
      const b = a0 + next;
      const c = b0 + next;
      const d = b0 + i;
      // Outward-facing winding: (b-a) x (c-a) = (0,1,0) x (0,1,1) = (+1,0,0) on +X side.
      indices.push(a, b, c, a, c, d);
    }
  }

  // Cap rear face (station 0, normal -Z)
  const rearCenterIdx = positions.length / 3;
  const rProf = stations[0].profile;
  const rMidY = (rProf[0][1] + rProf[halfLen - 1][1]) * 0.5;
  positions.push(0, rMidY, stations[0].z);
  for (let i = 0; i < ringLen; i++) {
    const next = (i + 1) % ringLen;
    indices.push(rearCenterIdx, next, i);
  }

  // Cap front face (last station, normal +Z)
  const frontCenterIdx = positions.length / 3;
  const last = stations.length - 1;
  const fProf = stations[last].profile;
  const fMidY = (fProf[0][1] + fProf[halfLen - 1][1]) * 0.5;
  positions.push(0, fMidY, stations[last].z);
  const f0 = last * ringLen;
  for (let i = 0; i < ringLen; i++) {
    const next = (i + 1) % ringLen;
    indices.push(frontCenterIdx, f0 + i, f0 + next);
  }

  let geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  if (!smooth) {
    const nonIdx = geo.toNonIndexed();
    geo.dispose();
    geo = nonIdx;
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Bowed translucent glazing pane with vertical sky-reflection gradient (same craft technique as Jimny!).
 */
export function glazing(
  outline: THREE.Shape,
  position: (x: number, y: number, bow: number) => Position,
  bowDepth = 0.022,
) {
  const boundary = outline.getPoints(5);
  if (boundary[0].equals(boundary[boundary.length - 1])) boundary.pop();
  const center = boundary.reduce((sum, p) => sum.add(p), new THREE.Vector2()).divideScalar(boundary.length);
  const bounds = new THREE.Box2().setFromPoints(boundary);
  const width = Math.max(0.001, bounds.max.x - bounds.min.x);
  const height = Math.max(0.001, bounds.max.y - bounds.min.y);
  const positions: number[] = [];
  const colors: number[] = [];
  const normals: number[] = [];
  const triangles: number[] = [];
  const dx = new THREE.Vector3(),
    dy = new THREE.Vector3(),
    origin = new THREE.Vector3();
  const winding = THREE.ShapeUtils.isClockWise(boundary) ? -1 : 1;
  function panePoint(x: number, y: number): Position {
    const u = ((x - bounds.min.x) / width) * 2 - 1;
    const v = ((y - bounds.min.y) / height) * 2 - 1;
    return position(x, y, bowDepth * (1 - u * u) * (1 - v * v));
  }
  const addVertex = (x: number, y: number) => {
    const p = panePoint(x, y);
    positions.push(...p);
    // Use the continuous pane's tangents, so a rectangular softbox does not reveal the triangle fan.
    origin.set(...p);
    dx.set(...panePoint(x + 0.0001, y)).sub(origin);
    dy.set(...panePoint(x, y + 0.0001)).sub(origin);
    const normal = dx.cross(dy).normalize().multiplyScalar(winding);
    normals.push(normal.x, normal.y, normal.z);
    const tint = 0.74 + (1 - (y - bounds.min.y) / height) * 0.26;
    colors.push(tint, tint, tint);
  };

  addVertex(center.x, center.y);
  for (const fraction of [0.55, 1]) {
    for (const p of boundary) {
      addVertex(THREE.MathUtils.lerp(center.x, p.x, fraction), THREE.MathUtils.lerp(center.y, p.y, fraction));
    }
  }
  const n = boundary.length;
  for (let i = 0; i < n; i++) {
    const a = i + 1;
    const b = ((i + 1) % n) + 1;
    triangles.push(0, a, b, a, a + n, b + n, a, b + n, b);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(triangles);
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return geometry;
}

/**
 * Curved 3D quad strip for windshields, rear glass, and side windows that follow cabin tumblehome.
 */
export function curvedGlassQuad(
  bl: Position,
  br: Position,
  tr: Position,
  tl: Position,
  bowNormal: Position,
  bowAmount = 0.028,
  segU = 6,
  segV = 4,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const vBL = new THREE.Vector3(...bl);
  const vBR = new THREE.Vector3(...br);
  const vTR = new THREE.Vector3(...tr);
  const vTL = new THREE.Vector3(...tl);
  const normal = new THREE.Vector3(...bowNormal).normalize();
  const bot = new THREE.Vector3();
  const top = new THREE.Vector3();
  const p = new THREE.Vector3();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const tint = 0.58 + (1 - v) * 0.52;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      bot.lerpVectors(vBL, vBR, u);
      top.lerpVectors(vTL, vTR, u);
      p.lerpVectors(bot, top, v);
      const bow = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * bowAmount;
      p.addScaledVector(normal, bow);
      positions.push(p.x, p.y, p.z);
      colors.push(tint, tint, tint);
    }
  }

  const cols = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = a + cols + 1;
      const d = a + cols;
      indices.push(a, b, c, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Dark recessed wheel-arch liner tub behind a wheel so there are no bright gaps behind tires.
 */
export function addWheelWell(
  parent: THREE.Group,
  mat: Part["material"],
  x: number,
  y: number,
  z: number,
  radius: number,
  width: number,
) {
  const inner = new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, width, 18);
  inner.rotateZ(Math.PI / 2);
  part(parent, inner, mat, [x, y, z]);
}

export function batchParts(source: THREE.Group, name: string) {
  source.updateWorldMatrix(true, true);
  const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const toDispose = new Set<THREE.BufferGeometry>();
  const group = new THREE.Group();
  group.name = name;
  source.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const mat = obj.material as THREE.Material;
    const raw = obj.geometry;
    toDispose.add(raw);
    const cloned = new THREE.BufferGeometry().copy(raw);
    cloned.applyMatrix4(obj.matrixWorld);
    // Normalize optional attributes so mergeGeometries never fails
    if (cloned.getAttribute("uv") && !("map" in mat && (mat as THREE.MeshStandardMaterial).map)) {
      cloned.deleteAttribute("uv");
    }
    if (!cloned.getAttribute("normal")) cloned.computeVertexNormals();
    // Panes on opposite sides must sort independently as the camera orbits.
    if (mat.transparent) {
      if (mat.vertexColors && !cloned.hasAttribute("color")) {
        const count = cloned.getAttribute("position").count;
        cloned.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(count * 3).fill(1), 3));
      }
      group.add(new THREE.Mesh(cloned, mat));
      return;
    }
    const list = byMaterial.get(mat) ?? [];
    list.push(cloned);
    byMaterial.set(mat, list);
  });

  for (const [mat, geos] of byMaterial) {
    // Ensure consistent vertex color attribute across merged geometries
    const hasColor = geos.some((g) => Boolean(g.getAttribute("color")));
    if (hasColor) {
      for (const g of geos) {
        if (!g.getAttribute("color")) {
          const count = g.getAttribute("position").count;
          g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(count * 3).fill(1), 3));
        }
      }
    }
    const merged = mergeParts(geos);
    for (const g of geos) g.dispose();
    if (merged) {
      const mesh = new THREE.Mesh(merged, mat);
      group.add(mesh);
    }
  }
  for (const raw of toDispose) raw.dispose();
  return group;
}

export function createPlateTexture(label: string) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 80;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#16191d";
  ctx.fillRect(0, 0, 256, 80);
  ctx.strokeStyle = "#d8dce0";
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, 246, 70);
  ctx.fillStyle = "#f4f6f8";
  ctx.font = '800 34px "Arial Black", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 128, 42);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface BaseFinishes {
  paint: THREE.MeshStandardMaterial;
  roofPaint: THREE.MeshStandardMaterial;
  trim: THREE.MeshStandardMaterial;
  glossBlack: THREE.MeshStandardMaterial;
  black: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  silver: THREE.MeshStandardMaterial;
  alloy: THREE.MeshStandardMaterial;
  alloyDark: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  tire: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  smokedGlass: THREE.MeshStandardMaterial;
  clearLens: THREE.MeshStandardMaterial;
  drl: THREE.MeshStandardMaterial;
  tailLed: THREE.MeshStandardMaterial;
  amber: THREE.MeshStandardMaterial;
  cyan: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  cardboard: THREE.MeshStandardMaterial;
  tarp: THREE.MeshStandardMaterial;
  red: THREE.MeshStandardMaterial;
  cabinInterior: THREE.MeshStandardMaterial;
  brakeDisc: THREE.MeshStandardMaterial;
}

export function baseMaterials(defaultHex: number, roofHex?: number): BaseFinishes {
  const glass = new THREE.MeshStandardMaterial({
    name: "glass",
    color: 0x34424a,
    roughness: 0.23,
    metalness: 0.1,
    envMapIntensity: 0.44,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  const smokedGlass = new THREE.MeshStandardMaterial({
    name: "smoked glass",
    color: 0x161a1e,
    roughness: 0.08,
    metalness: 0.24,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const clearLens = new THREE.MeshStandardMaterial({
    name: "clear lens",
    color: 0xeef6ff,
    roughness: 0.05,
    metalness: 0.15,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const drl = new THREE.MeshStandardMaterial({
    name: "drl",
    color: 0xf8fbff,
    emissive: 0xe8f3ff,
    emissiveIntensity: 0.55,
    roughness: 0.12,
  });
  const tailLed = new THREE.MeshStandardMaterial({
    name: "tail led",
    color: 0xb8121a,
    emissive: 0x8a0c12,
    emissiveIntensity: 0.55,
    roughness: 0.18,
  });
  const amber = new THREE.MeshStandardMaterial({
    name: "amber",
    color: 0xd98a18,
    emissive: 0x995a06,
    emissiveIntensity: 0.32,
    roughness: 0.22,
  });
  const cyan = new THREE.MeshStandardMaterial({
    name: "ev cyan",
    color: 0x26d0e8,
    emissive: 0x16b8d4,
    emissiveIntensity: 0.8,
    roughness: 0.15,
  });

  function bodyFinish(name: string, color: number) {
    return new THREE.MeshPhysicalMaterial({
      name,
      color,
      metalness: 0.32,
      roughness: 0.33,
      clearcoat: 0.75,
      clearcoatRoughness: 0.16,
    });
  }

  return {
    paint: bodyFinish("paint", defaultHex),
    roofPaint: bodyFinish("roof paint", roofHex ?? defaultHex),
    trim: finish("trim", 0x282b2e, 0.72, 0.05),
    glossBlack: finish("gloss black", 0x14171a, 0.14, 0.22),
    black: finish("chassis black", 0x181a1c, 0.86, 0.05),
    chrome: finish("chrome", 0xe2e6ea, 0.12, 0.9),
    silver: finish("silver", 0xb8bec4, 0.32, 0.65),
    alloy: finish("alloy", 0xd2d7dc, 0.22, 0.78),
    alloyDark: finish("alloy dark", 0x22262b, 0.26, 0.55),
    steel: finish("steel", 0x9aa2aa, 0.42, 0.58),
    tire: finish("tire", 0x1f2123, 0.88, 0.02),
    glass,
    smokedGlass,
    clearLens,
    drl,
    tailLed,
    amber,
    cyan,
    wood: finish("wood pallet", 0xb68d5c, 0.84, 0.02),
    cardboard: finish("cardboard box", 0xc49a6c, 0.88, 0.02),
    tarp: finish("canvas tarp", 0x3b4a43, 0.86, 0.02),
    red: finish("accent red", 0xc6121f, 0.34, 0.18),
    cabinInterior: finish("cabin interior", 0x23262a, 0.84, 0.04),
    brakeDisc: finish("brake disc", 0x8f969e, 0.36, 0.72),
  };
}

/** Machined 16-inch Taiwanese Swift wheel. A single polished casting joins all five spokes and the flange. */
function addSwiftWheelFace(parent: THREE.Group, m: BaseFinishes, radius: number, faceZ: number) {
  // Normalised outline of one swept window, starting beside the wheel centre.
  // The hook near the flange leaves the small silver return visible on the actual casting.
  const window:Point[]=[[.084,.246],[.093,.663],[.110,.724],[.247,.903],[.282,.91],[.301,.874],[.241,.757],[.457,.781],
    [.529,.771],[.620,.695],[.796,.535],[.853,.432],[.860,.389],[.228,.119],[.157,.159]];
  const pocket = roundedPath(window,.022).getPoints(3);
  if(pocket[0].equals(pocket[pocket.length-1]))pocket.pop();
  const center = pocket.reduce((v,p)=>v.add(p),new THREE.Vector2()).divideScalar(pocket.length);
  const metal = new THREE.Shape();
  metal.absarc(0,0,radius*1.004,0,2*Math.PI,false);
  const graphite=finish("Swift recessed casting",0x4c5157,.46,.48);
  const bevel=finish("Swift spoke bevel",0x71767c,.37,.55);
  const dish=(x:number,y:number)=>faceZ+.004-.014*(1-THREE.MathUtils.smoothstep(Math.hypot(x,y)/radius,.22,.91));

  for(let sector=0;sector<5;sector++) {
    const a=2*Math.PI*sector/5,cos=Math.cos(a),sin=Math.sin(a);
    function pathPoint(p:THREE.Vector2,scale:number,depth:number):Position {
      const u=THREE.MathUtils.lerp(center.x,p.x,scale),v=THREE.MathUtils.lerp(center.y,p.y,scale);
      const x=radius*(u*cos-v*sin),y=radius*(u*sin+v*cos);
      return [x,y,dish(x,y)-depth];
    }
    const hole=new THREE.Path();
    pocket.forEach((p,i)=>{const [x,y]=pathPoint(p,1,0);if(i===0)hole.moveTo(x,y);else hole.lineTo(x,y);});
    hole.closePath();
    metal.holes.push(hole);
    // The countersunk opening has a short bevel followed by a deep graphite
    // wall. Its recessed edge surrounds a true opening onto the brake barrel.
    for(const [outside,inside,top,bottom,material] of [
      [1,.955,0,.0028,bevel],[.955,.655,.0028,.038,graphite],
    ] as const) {
      const positions:number[]=[];
      for(let i=0;i<pocket.length;i++){
        const p=pocket[i],q=pocket[(i+1)%pocket.length];
        const p0=pathPoint(p,outside,top),q0=pathPoint(q,outside,top),p1=pathPoint(p,inside,bottom),q1=pathPoint(q,inside,bottom);
        const forward=(q0[0]-p0[0])*(p1[1]-p0[1])-(q0[1]-p0[1])*(p1[0]-p0[0])>0;
        const vertices=forward?[p0,q0,p1,q0,q1,p1]:[p0,p1,q0,q0,p1,q1];
        for(const v of vertices)positions.push(...v);
      }
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
      geometry.computeVertexNormals();part(parent,geometry,material);
    }
  }

  const geometry=new THREE.ShapeGeometry(metal,56);
  const points=geometry.getAttribute("position");
  for(let i=0;i<points.count;i++)points.setZ(i,dish(points.getX(i),points.getY(i)));
  geometry.computeVertexNormals();
  part(parent,geometry,m.alloy);
}

export function makeAutoWheel(
  m: BaseFinishes,
  opts: {
    radius: number;
    width: number;
    rimRadius: number;
    style: "machined" | "aero" | "blackSport";
  },
) {
  const { radius, width, rimRadius, style } = opts;
  const w = new THREE.Group();
  const halfW = width * 0.5;
  const shoulder = radius - 0.022;

  // Sculpted tire profile with rounded shoulders and inner lip
  const tireGeo = surfaceOfRevolution(
    [
      [rimRadius - 0.008, -halfW + 0.015],
      [rimRadius + 0.015, -halfW],
      [shoulder, -halfW * 0.94],
      [radius, -halfW * 0.76],
      ...[-0.46, -0.14, 0.14, 0.46].flatMap((fraction): Point[] => [
        [radius, halfW * fraction - 0.0035],
        [radius - 0.004, halfW * fraction],
        [radius, halfW * fraction + 0.0035],
      ]),
      [radius, halfW * 0.76],
      [shoulder, halfW * 0.94],
      [rimRadius + 0.015, halfW],
      [rimRadius - 0.008, halfW - 0.015],
    ],
    48,
  );
  part(w, tireGeo, m.tire);

  ring(w, m.tire, radius - 0.03, 0.0018, [0, 0, halfW * 0.97]);
  ring(w, m.tire, rimRadius + 0.021, 0.0015, [0, 0, halfW + 0.0005]);

  // Recess the rotor inside an open barrel, leaving visible gaps between the spokes.
  disk(w, m.black, rimRadius * 0.96, 0.012, [0, 0, -halfW * 0.77], 32);
  const factorySwift = style === "machined";
  // The small Swift front disc sits in shadow behind the five openings.
  disk(w, factorySwift ? m.alloyDark : m.brakeDisc, rimRadius * (factorySwift ? 0.62 : 0.70), 0.014, [0, 0, halfW * 0.2], 32);

  // Outer metallic rim flange
  const flangeMat = style === "blackSport" ? m.alloyDark : m.alloy;
  ring(w, flangeMat, rimRadius, 0.005, [0, 0, halfW - 0.016]);

  const aero = style === "aero";
  const machined = style === "blackSport" ? m.alloyDark : m.alloy;
  const face = halfW - 0.016;
  if (factorySwift) addSwiftWheelFace(w,m,rimRadius,face);
  function spoke(material: Part["material"], outline: Point[], z: number, angle: number, depth: number) {
    const shape = roundedPath(
      outline.map(([x, y]) => [x * rimRadius, y * rimRadius]),
      0.005,
    );
    const mesh = part(w, extrude(shape, depth, 0.0014, 1, 3), material, [0, 0, z]);
    mesh.rotation.z = angle;
  }
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    if (aero) {
      // Each sector of the 18-inch EV wheel has a ribbed resin insert and a polished outer facet.
      spoke(
        m.alloyDark,
        [
          [-0.13, 0.11],
          [0.01, 0.48],
          [0.17, 0.99],
          [0.47, 0.88],
          [0.79, 0.6],
          [0.13, 0.19],
        ],
        face - 0.014,
        angle,
        0.012,
      );
      spoke(
        machined,
        [
          [0.18, 0.975],
          [0.44, 0.89],
          [0.65, 0.77],
          [0.772, 0.615],
          [0.31, 0.742],
        ],
        face,
        angle,
        0.002,
      );
      const blade = new THREE.Group();
      blade.rotation.z = angle;
      w.add(blade);
      for (let rib = 1; rib <= 8; rib++) {
        const t = rib / 10;
        rod(
          blade,
          m.black,
          [(0.31 - 0.33 * t) * rimRadius, (0.735 - 0.34 * t) * rimRadius, face],
          [(0.76 - 0.56 * t) * rimRadius, (0.598 - 0.28 * t) * rimRadius, face],
          0.0017,
          5,
        );
      }
    } else if (!factorySwift) {
      // Keep the slimmer twin branches on the optional black wheel.
      spoke(
        m.alloyDark,
        [
          [-0.1, 0.15],
          [-0.23, 0.73],
          [-0.15, 0.98],
          [0.3, 0.94],
          [0.48, 0.81],
          [0.32, 0.72],
          [0.14, 0.22],
        ],
        face - 0.024,
        angle,
        0.017,
      );
      spoke(
        machined,
        [
          [-0.055, 0.2],
          [-0.12, 0.88],
          [-0.16, 0.976],
          [0.06, 0.996],
          [0.32, 0.942],
          [0.19, 0.75],
          [0.066, 0.21],
        ],
        face - 0.001,
        angle,
        0.002,
      );
      spoke(
        machined,
        [
          [0.075, 0.19],
          [0.34, 0.73],
          [0.49, 0.79],
          [0.44, 0.85],
          [0.31, 0.82],
          [0.123, 0.24],
        ],
        face - 0.002,
        angle,
        0.002,
      );
    }
  }
  disk(w, m.alloyDark, rimRadius * 0.28, 0.026, [0, 0, face - 0.009], 24);
  const lugs = aero ? 5 : 4;
  for (let i = 0; i < lugs; i++) {
    const a = ((i + 0.5) / lugs) * 2 * Math.PI;
    const x = Math.cos(a) * rimRadius * 0.225;
    const y = Math.sin(a) * rimRadius * 0.225;
    disk(w, m.black, 0.012, 0.004, [x, y, face + 0.005], 10);
    disk(w, factorySwift ? m.chrome : m.steel, factorySwift ? 0.009 : 0.007, 0.007, [x, y, face + 0.007], 6);
  }
  disk(w, m.glossBlack, rimRadius * 0.135, 0.011, [0, 0, face + 0.006], 20);
  addSuzukiBadge(w, factorySwift ? m.chrome : m.silver, [0, 0, face + 0.012], rimRadius * (factorySwift ? 0.142 : 0.125));
  return w;
}

export function addSuzukiBadge(parent: THREE.Group, mat: Part["material"], at: Position, scale = 0.078, flip = false) {
  const g = new THREE.Group();
  const s = scale;
  const outline: Point[] = [
    [-0.23, 0.27],
    [0.24, -0.04],
    [0.34, 0.02],
    [-0.49, 0.58],
    [-0.29, 0.68],
    [0, 0.91],
    [0.61, 0.49],
    [0.47, 0.4],
    [0.33, 0.4],
    [-0.11, 0.69],
    [-0.17, 0.65],
    [0.63, 0.11],
    [0.38, -0.04],
    [0.04, -0.32],
    [-0.58, 0.1],
    [-0.44, 0.19],
    [-0.32, 0.19],
  ];
  const geo = extrude(
    roundedPath(
      outline.map(([x, y]) => [x * s, (y - 0.29) * s]),
      s * 0.014,
    ),
    s * 0.064,
    s * 0.011,
  );
  const m = new THREE.Mesh(geo, mat);
  m.position.z = -s * 0.025;
  g.add(m);
  g.position.set(...at);
  if (flip) g.rotation.y = Math.PI;
  parent.add(g);
  return g;
}

export function addRoofBox(parent: THREE.Group, m: BaseFinishes, roofY: number, zCenter: number, railHalfX: number) {
  for (const dz of [-0.5, 0.48]) {
    box(parent, m.silver, [railHalfX * 2 + 0.08, 0.024, 0.054], [0, roofY + 0.042, zCenter + dz], 0.008);
    for (const s of [-1, 1]) {
      box(parent, m.trim, [0.05, 0.058, 0.068], [s * railHalfX, roofY + 0.018, zCenter + dz], 0.01);
      // The curved base of the box sits above the bars. Clamp it at four points.
      box(parent, m.black, [0.126, 0.056, 0.085], [s * 0.205, roofY + 0.064, zCenter + dz], 0.009);
    }
  }
  const shell: LoftStation[] = [
    {
      z: zCenter - 0.86,
      profile: [
        [0, roofY + 0.09],
        [0.24, roofY + 0.1],
        [0.28, roofY + 0.18],
        [0.2, roofY + 0.25],
        [0, roofY + 0.26],
      ],
    },
    {
      z: zCenter - 0.56,
      profile: [
        [0, roofY + 0.06],
        [0.34, roofY + 0.08],
        [0.39, roofY + 0.21],
        [0.3, roofY + 0.34],
        [0, roofY + 0.36],
      ],
    },
    {
      z: zCenter + 0.12,
      profile: [
        [0, roofY + 0.06],
        [0.35, roofY + 0.08],
        [0.4, roofY + 0.2],
        [0.3, roofY + 0.33],
        [0, roofY + 0.35],
      ],
    },
    {
      z: zCenter + 0.62,
      profile: [
        [0, roofY + 0.07],
        [0.28, roofY + 0.09],
        [0.32, roofY + 0.17],
        [0.22, roofY + 0.25],
        [0, roofY + 0.27],
      ],
    },
    {
      z: zCenter + 0.9,
      profile: [
        [0, roofY + 0.1],
        [0.14, roofY + 0.11],
        [0.16, roofY + 0.14],
        [0.1, roofY + 0.17],
        [0, roofY + 0.18],
      ],
    },
  ];
  part(parent, loftShell(shell), m.glossBlack);
  // Follow the tapered lower edge, including the narrower front of the box.
  for (const s of [-1, 1]) {
    const lip = ({ z, profile }: LoftStation): Position => [s * profile[1][0], profile[1][1], z];
    for (let i = 1; i < shell.length; i++) rod(parent, m.silver, lip(shell[i - 1]), lip(shell[i]), 0.006);
  }
}

export function addPlates(parent: THREE.Group, label: string, frontAt: Position, rearAt: Position) {
  const tex = createPlateTexture(label);
  const mat = tex
    ? new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.08 })
    : finish("plate", 0x1a1d20, 0.4);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.125), mat);
  f.position.set(...frontAt);
  parent.add(f);
  const r = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.125), mat);
  r.position.set(...rearAt);
  r.rotation.y = Math.PI;
  parent.add(r);
}
