import * as THREE from "three";
import type { Car3DEnvironmentId } from "@/components/car3d/configurations";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createGroundTexture(theme: "trail" | "sand") {
  if (typeof document === "undefined") return null;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const rand = mulberry32(theme === "trail" ? 4099 : 8821);
  ctx.fillStyle = theme === "trail" ? "#b7aa92" : "#d8bc90";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 140; i++) {
    const y = rand() * size;
    const h = 2 + rand() * 6;
    const alpha = theme === "sand" ? 0.08 + rand() * 0.08 : 0.04 + rand() * 0.06;
    ctx.fillStyle = rand() > 0.5
      ? `rgba(255, 246, 228, ${alpha})`
      : `rgba(82, 66, 46, ${alpha})`;
    ctx.fillRect(0, y, size, h);
  }

  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.7 + rand() * (theme === "trail" ? 2.1 : 1.4);
    const shade = rand();
    if (shade > 0.72) ctx.fillStyle = theme === "trail" ? "rgba(232, 221, 198, 0.4)" : "rgba(255, 242, 214, 0.36)";
    else if (shade > 0.35) ctx.fillStyle = theme === "trail" ? "rgba(116, 106, 92, 0.34)" : "rgba(164, 126, 82, 0.32)";
    else ctx.fillStyle = theme === "trail" ? "rgba(62, 57, 50, 0.32)" : "rgba(120, 86, 52, 0.28)";
    ctx.fillRect(x, y, r * 1.6, r * 1.6);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(18, 18);
  texture.anisotropy = 2;
  return texture;
}

function createUrbanRoadTexture() {
  if (typeof document === "undefined") return null;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const rand = mulberry32(9421);
  // Subtle modern architectural plaza / clean asphalt base
  ctx.fillStyle = "#5c6268";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.6;
    const shade = rand();
    if (shade > 0.65) ctx.fillStyle = "rgba(182, 188, 194, 0.22)";
    else if (shade > 0.3) ctx.fillStyle = "rgba(74, 79, 85, 0.24)";
    else ctx.fillStyle = "rgba(44, 48, 52, 0.25)";
    ctx.fillRect(x, y, r * 1.5, r * 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(16, 16);
  texture.anisotropy = 2;
  return texture;
}

function createSkyTexture(theme: Car3DEnvironmentId) {
  if (typeof document === "undefined") return null;
  const width = 768;
  const height = 384;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  if (theme === "trail") {
    grad.addColorStop(0.0, "#3f75aa");
    grad.addColorStop(0.28, "#7aaad2");
    grad.addColorStop(0.46, "#c6dae5");
    grad.addColorStop(0.53, "#e4e0d5");
    grad.addColorStop(0.62, "#9a907c");
    grad.addColorStop(1.0, "#5c5446");
  } else if (theme === "sand") {
    grad.addColorStop(0.0, "#3f608e");
    grad.addColorStop(0.24, "#859cb6");
    grad.addColorStop(0.43, "#e4b282");
    grad.addColorStop(0.52, "#f7d5a5");
    grad.addColorStop(0.62, "#b58458");
    grad.addColorStop(1.0, "#754f34");
  } else if (theme === "urban") {
    grad.addColorStop(0.0, "#4c82b8");
    grad.addColorStop(0.28, "#8bb5dc");
    grad.addColorStop(0.48, "#d4e3ee");
    grad.addColorStop(0.54, "#e6ebee");
    grad.addColorStop(0.64, "#9ca4ab");
    grad.addColorStop(1.0, "#5c6268");
  } else {
    grad.addColorStop(0.0, "#dde2df");
    grad.addColorStop(0.48, "#eff2ef");
    grad.addColorStop(0.55, "#e5e8e3");
    grad.addColorStop(1.0, "#cfd4ce");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  if (theme === "urban") {
    const sun = ctx.createRadialGradient(width * 0.30, height * 0.30, 8, width * 0.30, height * 0.30, 140);
    sun.addColorStop(0, "rgba(255, 254, 246, 0.90)");
    sun.addColorStop(0.4, "rgba(232, 244, 255, 0.32)");
    sun.addColorStop(1, "rgba(232, 244, 255, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, width, height);

    const rand = mulberry32(5527);
    for (let i = 0; i < 24; i++) {
      const cx = rand() * width;
      const cy = height * (0.14 + rand() * 0.22);
      const rx = 34 + rand() * 82;
      const ry = 8 + rand() * 14;
      const cloudGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cloudGrad.addColorStop(0, `rgba(255, 255, 255, ${0.22 + rand() * 0.20})`);
      cloudGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Soft distant Taipei-style mountain backdrop + modern city skyline silhouette
    ctx.beginPath();
    ctx.moveTo(0, height * 0.60);
    for (let x = 0; x <= width; x += 6) {
      const u = (x / width) * Math.PI * 2;
      const ridge = Math.sin(u * 2 + 0.5) * 0.45 + Math.sin(u * 5 + 1.8) * 0.22;
      const y = height * (0.525 - Math.max(0, ridge + 0.4) * 0.055);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height * 0.60);
    ctx.closePath();
    ctx.fillStyle = "rgba(130, 148, 162, 0.46)";
    ctx.fill();

    // Distant architectural skyline silhouettes along the horizon
    for (let x = 0; x < width; x += 12 + Math.floor(rand() * 16)) {
      const bw = 9 + Math.floor(rand() * 16);
      const bh = 8 + Math.floor(rand() * 34);
      ctx.fillStyle = rand() > 0.5 ? "rgba(104, 118, 130, 0.52)" : "rgba(122, 136, 148, 0.44)";
      ctx.fillRect(x, height * 0.545 - bh, bw, bh + 18);
    }
  } else if (theme !== "studio") {
    const sunX = width * (theme === "trail" ? 0.28 : 0.68);
    const sunY = height * (theme === "trail" ? 0.34 : 0.41);
    const sun = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 150);
    sun.addColorStop(0, "rgba(255, 252, 236, 0.92)");
    sun.addColorStop(0.32, theme === "sand" ? "rgba(255, 208, 146, 0.46)" : "rgba(255, 246, 222, 0.34)");
    sun.addColorStop(1, "rgba(255, 245, 218, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, width, height);

    const rand = mulberry32(theme === "trail" ? 1301 : 7753);
    for (let i = 0; i < 32; i++) {
      const cx = rand() * width;
      const cy = height * (0.14 + rand() * 0.25);
      const rx = 36 + rand() * 90;
      const ry = 8 + rand() * 16;
      const cloudGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      const tint = theme === "sand" ? "255, 232, 206" : "255, 255, 252";
      cloudGrad.addColorStop(0, `rgba(${tint}, ${0.24 + rand() * 0.22})`);
      cloudGrad.addColorStop(1, `rgba(${tint}, 0)`);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const layers = theme === "trail"
      ? [
        { base: 0.515, amp: 0.088, color: "rgba(96, 122, 122, 0.58)", freq: 1.0, phase: 0.4 },
        { base: 0.528, amp: 0.062, color: "rgba(74, 96, 78, 0.78)", freq: 1.7, phase: 2.0 },
        { base: 0.540, amp: 0.040, color: "rgba(62, 78, 58, 0.88)", freq: 2.6, phase: 4.1 },
      ]
      : [
        { base: 0.515, amp: 0.068, color: "rgba(164, 114, 84, 0.58)", freq: 1.1, phase: 1.1 },
        { base: 0.528, amp: 0.048, color: "rgba(136, 86, 56, 0.76)", freq: 2.0, phase: 3.2 },
        { base: 0.540, amp: 0.032, color: "rgba(116, 72, 46, 0.88)", freq: 2.9, phase: 0.7 },
      ];

    for (const layer of layers) {
      ctx.beginPath();
      ctx.moveTo(0, height * 0.64);
      for (let x = 0; x <= width; x += 6) {
        const u = (x / width) * Math.PI * 2;
        const ridge =
          Math.sin(u * 2 * layer.freq + layer.phase) * 0.45 +
          Math.sin(u * 5 * layer.freq + layer.phase * 1.7) * 0.30 +
          Math.sin(u * 11 * layer.freq + 0.9) * 0.14 +
          Math.cos(u * 3 * layer.freq - 0.5) * 0.24;
        const y = height * (layer.base - Math.max(0, ridge + 0.52) * layer.amp);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height * 0.64);
      ctx.closePath();
      ctx.fillStyle = layer.color;
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function trailCenterX(z: number) {
  return Math.sin(z * 0.11) * 2.4 + Math.sin(z * 0.045) * 1.6;
}

function terrainHeight(x: number, z: number) {
  const dist = Math.hypot(x, z);
  const clearingFade = THREE.MathUtils.smoothstep(dist, 9.2, 17.5);
  if (clearingFade <= 0.0001) {
    const microFade = THREE.MathUtils.smoothstep(dist, 2.7, 5.2);
    const roadOffset = Math.abs(x - trailCenterX(z));
    const rut = Math.exp(-Math.pow(Math.abs(roadOffset - 0.74) / 0.34, 2)) * -0.032;
    return microFade * rut;
  }

  const roadX = trailCenterX(z);
  const roadOffset = Math.abs(x - roadX);
  const roadMask = THREE.MathUtils.smoothstep(roadOffset, 2.2, 6.2);
  const roadClimb = (1 - roadMask) * THREE.MathUtils.smoothstep(dist, 10.0, 34.0) * 1.15;

  const angle = Math.atan2(z, x);
  const rolling =
    Math.sin(x * 0.14 + z * 0.11) * 0.65 +
    Math.cos(x * 0.09 - z * 0.16) * 0.55 +
    Math.sin(x * 0.34 + z * 0.28) * 0.22;
  const ridge =
    1.2 +
    Math.abs(Math.sin(angle * 3.0 + 0.6)) * 2.6 +
    Math.abs(Math.cos(angle * 5.0 - 0.5)) * 1.4;
  const hills = roadMask * (0.45 + Math.max(0, rolling + 0.5) * 0.8 + ridge * THREE.MathUtils.smoothstep(dist, 14.0, 38.0));

  return clearingFade * (roadClimb + hills);
}

function makeRockGeometry(seed: number, detail = 1) {
  const rand = mulberry32(seed);
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const axes = [
    new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
    new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
    new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
  ];
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n1 = Math.sin(v.dot(axes[0]) * 3.6 + seed) * 0.18;
    const n2 = Math.cos(v.dot(axes[1]) * 5.2 + seed * 0.7) * 0.12;
    const n3 = Math.sin(v.dot(axes[2]) * 2.4) * 0.15;
    const squashY = v.y < 0 ? 0.55 : 0.72;
    const scale = 1 + n1 + n2 + n3;
    pos.setXYZ(i, v.x * scale, v.y * scale * squashY, v.z * scale);
  }
  const flat = geo.toNonIndexed();
  geo.dispose();
  flat.computeVertexNormals();
  return flat;
}

function paintTerrainVertices(geometry: THREE.PlaneGeometry, theme: "trail" | "sand") {
  const pos = geometry.attributes.position;
  const count = pos.count;
  let colorAttr = geometry.getAttribute("color") as THREE.BufferAttribute | undefined;
  if (!colorAttr) {
    colorAttr = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    geometry.setAttribute("color", colorAttr);
  }

  const cTrail = new THREE.Color(theme === "trail" ? "#b69c77" : "#d9b583");
  const cSand = new THREE.Color(theme === "trail" ? "#cbb692" : "#e5c595");
  const cGravel = new THREE.Color(theme === "trail" ? "#847c6e" : "#b88a5d");
  const cSlope = new THREE.Color(theme === "trail" ? "#566348" : "#9c6d49");
  const cRidge = new THREE.Color(theme === "trail" ? "#3f4e39" : "#7d5238");
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const roadOffset = Math.abs(x - trailCenterX(z));
    const sandPatch = 0.5 + 0.5 * Math.sin(x * 0.38 + z * 0.29) * Math.cos(x * 0.22 - z * 0.41);

    if (roadOffset < 2.2) {
      const trackTint = Math.exp(-Math.pow(Math.abs(roadOffset - 0.74) / 0.36, 2)) * 0.22;
      tmp.copy(cTrail).lerp(cSand, sandPatch * 0.45).lerp(cGravel, trackTint);
    } else if (roadOffset < 5.6) {
      const t = (roadOffset - 2.2) / 3.4;
      tmp.copy(cSand).lerp(cGravel, t * 0.82);
    } else {
      const hT = THREE.MathUtils.clamp((y - 0.25) / 2.6, 0, 1);
      tmp.copy(cGravel).lerp(cSlope, THREE.MathUtils.clamp(sandPatch * 0.45 + hT * 0.75, 0, 1));
      tmp.lerp(cRidge, THREE.MathUtils.clamp((y - 1.5) / 3.8, 0, 0.85));
    }
    colorAttr.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  colorAttr.needsUpdate = true;
}

export interface ShowroomWorld {
  root: THREE.Group;
  applyTheme(theme: Car3DEnvironmentId, scene: THREE.Scene): void;
  setLights(sun: THREE.DirectionalLight, rim: THREE.DirectionalLight, hemi: THREE.HemisphereLight): void;
  dispose(): void;
}

export function createShowroomWorld(groundY: number, initialTheme: Car3DEnvironmentId): ShowroomWorld {
  const root = new THREE.Group();
  root.name = "showroom environment";

  // Lazy-cache textures so initial mount only builds assets for the active theme.
  const groundTextures: Partial<Record<"trail" | "sand", THREE.CanvasTexture | null>> = {};
  let urbanTexture: THREE.CanvasTexture | null | undefined;
  const skyTextures: Partial<Record<Car3DEnvironmentId, THREE.CanvasTexture | null>> = {
    [initialTheme]: createSkyTexture(initialTheme),
  };

  function getGroundTexture(theme: "trail" | "sand") {
    if (!(theme in groundTextures)) groundTextures[theme] = createGroundTexture(theme);
    return groundTextures[theme] ?? null;
  }

  function getUrbanTexture() {
    if (urbanTexture === undefined) urbanTexture = createUrbanRoadTexture();
    return urbanTexture ?? null;
  }

  function getSkyTexture(theme: Car3DEnvironmentId) {
    if (!(theme in skyTextures)) skyTextures[theme] = createSkyTexture(theme);
    return skyTextures[theme] ?? null;
  }

  // 1. Sky Dome (MeshBasicMaterial: zero lighting cost)
  const skyGeo = new THREE.SphereGeometry(58, 24, 16);
  const skyMat = new THREE.MeshBasicMaterial({
    map: getSkyTexture(initialTheme) ?? undefined,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  sky.name = "sky dome";
  root.add(sky);

  // 2. Sculpted 3D Off-Road Terrain (MeshLambertMaterial: matte diffuse, ~5x faster than PBR on background pixels)
  const terrainGeo = new THREE.PlaneGeometry(96, 96, 48, 48);
  terrainGeo.rotateX(-Math.PI / 2);
  const tPos = terrainGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const z = tPos.getZ(i);
    tPos.setY(i, terrainHeight(x, z));
  }
  terrainGeo.computeVertexNormals();
  paintTerrainVertices(terrainGeo, "trail");

  const terrainMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    map: initialTheme === "trail" ? (getGroundTexture("trail") ?? undefined) : undefined,
    vertexColors: true,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.position.y = groundY - 0.008;
  terrain.name = "offroad terrain";

  // Clean flat floor for Studio mode
  const studioFloorGeo = new THREE.CircleGeometry(46, 36);
  studioFloorGeo.rotateX(-Math.PI / 2);
  const studioFloorMat = new THREE.MeshLambertMaterial({ color: 0xe6e9e5 });
  const studioFloor = new THREE.Mesh(studioFloorGeo, studioFloorMat);
  studioFloor.position.y = groundY - 0.008;
  studioFloor.visible = false;
  root.add(studioFloor);

  // Clean Urban Avenue / Boulevard floor (MeshLambertMaterial, ultra-fast, clear 360° orbit!)
  const urbanGroup = new THREE.Group();
  urbanGroup.name = "urban avenue";
  urbanGroup.visible = false;

  const asphaltGeo = new THREE.CircleGeometry(48, 40);
  asphaltGeo.rotateX(-Math.PI / 2);
  const asphaltMat = new THREE.MeshLambertMaterial({
    color: 0xdce0e4,
    map: initialTheme === "urban" ? (getUrbanTexture() ?? undefined) : undefined,
  });
  const asphalt = new THREE.Mesh(asphaltGeo, asphaltMat);
  asphalt.position.y = groundY - 0.008;
  urbanGroup.add(asphalt);

  // Crisp road edge lines, subtle dashed lane dividers & elevated concrete curbs outside camera path
  const lineMat = new THREE.MeshLambertMaterial({ color: 0xebedf0 });
  const curbMat = new THREE.MeshLambertMaterial({ color: 0xc2c6ca });
  const sidewalkMat = new THREE.MeshLambertMaterial({ color: 0xd0d4d8 });
  for (const s of [-1, 1]) {
    const edgeLine = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 72), lineMat);
    edgeLine.rotation.x = -Math.PI / 2;
    edgeLine.position.set(s * 3.85, groundY - 0.004, 0);
    urbanGroup.add(edgeLine);

    // Concrete curb + wide architectural sidewalk well outside the vehicle
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 76), curbMat);
    curb.position.set(s * 4.55, groundY + 0.06, 0);
    urbanGroup.add(curb);

    const walk = new THREE.Mesh(new THREE.PlaneGeometry(36, 76), sidewalkMat);
    walk.rotation.x = -Math.PI / 2;
    walk.position.set(s * 22.7, groundY + 0.125, 0);
    urbanGroup.add(walk);
  }

  // Subtle dashed lane marks offset to the side so the car rests cleanly in its own lane
  const dashGeo = new THREE.PlaneGeometry(0.14, 2.2);
  dashGeo.rotateX(-Math.PI / 2);
  const dashInst = new THREE.InstancedMesh(dashGeo, lineMat, 14);
  const uDummy = new THREE.Object3D();
  for (let i = 0; i < 14; i++) {
    uDummy.position.set(-2.25, groundY - 0.004, -30 + i * 4.8);
    uDummy.rotation.set(0, 0, 0);
    uDummy.scale.set(1, 1, 1);
    uDummy.updateMatrix();
    dashInst.setMatrixAt(i, uDummy.matrix);
  }
  dashInst.instanceMatrix.needsUpdate = true;
  urbanGroup.add(dashInst);

  // Distant sleek boulevard planter trees (far outside orbit radius r >= 11m so 360° never clips)
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6b5a4d });
  const canopyMat = new THREE.MeshLambertMaterial({ color: 0x56744f, flatShading: true });
  const trunkGeo = new THREE.CylinderGeometry(0.10, 0.14, 1.8, 6);
  const canopyGeo = new THREE.IcosahedronGeometry(1.05, 1);
  const treeCoords: [number, number][] = [];
  for (const s of [-1, 1]) {
    for (const z of [-24, -14, -4, 6, 16, 26]) {
      treeCoords.push([s * 11.2, z]);
    }
  }
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCoords.length);
  treeCoords.forEach(([tx, tz], i) => {
    uDummy.position.set(tx, groundY + 1.0, tz);
    uDummy.scale.set(1, 1, 1);
    uDummy.updateMatrix();
    trunks.setMatrixAt(i, uDummy.matrix);

    uDummy.position.set(tx, groundY + 2.45, tz);
    uDummy.scale.set(1.05, 1.25, 1.05);
    uDummy.updateMatrix();
    canopies.setMatrixAt(i, uDummy.matrix);
  });
  trunks.instanceMatrix.needsUpdate = true;
  canopies.instanceMatrix.needsUpdate = true;
  urbanGroup.add(trunks, canopies);
  root.add(urbanGroup);

  const offroadGroup = new THREE.Group();
  offroadGroup.add(terrain);

  // 3. Sculpted 3D Rocks & Boulders (MeshLambertMaterial, InstancedMesh for minimal draw calls)
  const rockMatA = new THREE.MeshLambertMaterial({ color: 0x7c7971, flatShading: true });
  const rockMatB = new THREE.MeshLambertMaterial({ color: 0xa29076, flatShading: true });
  const rockMatC = new THREE.MeshLambertMaterial({ color: 0x60635c, flatShading: true });

  const rockGeos = [makeRockGeometry(101, 1), makeRockGeometry(211, 1), makeRockGeometry(307, 1)];
  const rockMats = [rockMatA, rockMatB, rockMatC];
  const rockPlacements: { x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number; rx: number; variant: number }[] = [];

  const rand = mulberry32(202608);
  for (let i = 0; i < 96; i++) {
    const angle = rand() * Math.PI * 2;
    const tier = i < 42 ? 0 : i < 74 ? 1 : 2;
    const radius = tier === 0
      ? 2.65 + rand() * 6.0
      : tier === 1
        ? 10.6 + rand() * 7.5
        : 16.5 + rand() * 14.0;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const roadDist = Math.abs(x - trailCenterX(z));
    if (roadDist < 1.85 && radius < 12.5) continue;

    const baseScale = tier === 0
      ? 0.07 + rand() * 0.13
      : tier === 1
        ? 0.36 + rand() * 0.56
        : 0.95 + rand() * 1.45;
    const sx = baseScale * (0.9 + rand() * 0.55);
    const sy = tier === 0
      ? baseScale * (0.42 + rand() * 0.32)
      : baseScale * (0.55 + rand() * 0.55);
    const sz = baseScale * (0.9 + rand() * 0.55);
    const y = groundY + terrainHeight(x, z) + sy * 0.25;
    rockPlacements.push({
      x, y, z, sx, sy, sz,
      ry: rand() * Math.PI * 2,
      rx: (rand() - 0.5) * 0.32,
      variant: i % 3,
    });
  }

  const dummy = new THREE.Object3D();
  for (let v = 0; v < 3; v++) {
    const groupItems = rockPlacements.filter((r) => r.variant === v);
    const inst = new THREE.InstancedMesh(rockGeos[v], rockMats[v], groupItems.length);
    groupItems.forEach((r, idx) => {
      dummy.position.set(r.x, r.y, r.z);
      dummy.rotation.set(r.rx, r.ry, 0);
      dummy.scale.set(r.sx, r.sy, r.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    offroadGroup.add(inst);
  }

  // 4. Hardy Mountain Scrub / Dry Grass Tufts
  const bladeGeo = new THREE.ConeGeometry(0.04, 0.38, 3);
  bladeGeo.translate(0, 0.19, 0);
  const grassMat = new THREE.MeshLambertMaterial({ color: 0x677246 });
  const grassTransforms: THREE.Matrix4[] = [];
  for (let i = 0; i < 48; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = i < 16 ? 3.5 + rand() * 4.5 : 10.2 + rand() * 14.0;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (Math.abs(x - trailCenterX(z)) < 2.2) continue;
    const baseY = groundY + terrainHeight(x, z);
    const blades = 4 + Math.floor(rand() * 4);
    for (let b = 0; b < blades; b++) {
      const a = (b / blades) * Math.PI * 2 + rand() * 0.5;
      const spread = 0.03 + rand() * 0.11;
      dummy.position.set(x + Math.cos(a) * spread, baseY - 0.02, z + Math.sin(a) * spread);
      dummy.rotation.set((rand() - 0.5) * 0.65, rand() * Math.PI * 2, (rand() - 0.5) * 0.65);
      const s = radius < 9 ? 0.48 + rand() * 0.42 : 0.9 + rand() * 1.15;
      dummy.scale.set(s * 0.85, s, s * 0.85);
      dummy.updateMatrix();
      grassTransforms.push(dummy.matrix.clone());
    }
  }
  const grassInst = new THREE.InstancedMesh(bladeGeo, grassMat, grassTransforms.length);
  grassTransforms.forEach((m, idx) => grassInst.setMatrixAt(idx, m));
  grassInst.instanceMatrix.needsUpdate = true;
  offroadGroup.add(grassInst);

  root.add(offroadGroup);

  let sunLight: THREE.DirectionalLight | undefined;
  let rimLight: THREE.DirectionalLight | undefined;
  let hemiLight: THREE.HemisphereLight | undefined;
  let activeTheme: Car3DEnvironmentId | null = null;

  return {
    root,
    setLights(sun, rim, hemi) {
      sunLight = sun;
      rimLight = rim;
      hemiLight = hemi;
    },
    applyTheme(theme, scene) {
      if (theme === activeTheme) return;
      activeTheme = theme;
      const isOffroad = theme === "trail" || theme === "sand";
      offroadGroup.visible = isOffroad;
      urbanGroup.visible = theme === "urban";
      studioFloor.visible = theme === "studio";
      const prevSky = Boolean(skyMat.map);
      skyMat.map = getSkyTexture(theme);
      if (prevSky !== Boolean(skyMat.map)) skyMat.needsUpdate = true;

      if (theme === "trail") {
        paintTerrainVertices(terrainGeo, "trail");
        const prevMap = Boolean(terrainMat.map);
        terrainMat.map = getGroundTexture("trail");
        if (prevMap !== Boolean(terrainMat.map)) terrainMat.needsUpdate = true;
        rockMatA.color.setHex(0x7c7971);
        rockMatB.color.setHex(0xa39278);
        rockMatC.color.setHex(0x5e625a);
        grassMat.color.setHex(0x647044);
        scene.fog = new THREE.FogExp2(0xdad7cc, 0.017);
        if (sunLight) {
          sunLight.color.setHex(0xfff5e2);
          sunLight.intensity = 2.35;
          sunLight.position.set(6.5, 9.5, 6.0);
        }
        if (rimLight) {
          rimLight.color.setHex(0xcbe0ff);
          rimLight.intensity = 0.88;
        }
        if (hemiLight) {
          hemiLight.color.setHex(0xdfeeff);
          hemiLight.groundColor.setHex(0x8a7d65);
          hemiLight.intensity = 0.82;
        }
      } else if (theme === "sand") {
        paintTerrainVertices(terrainGeo, "sand");
        const prevMap = Boolean(terrainMat.map);
        terrainMat.map = getGroundTexture("sand");
        if (prevMap !== Boolean(terrainMat.map)) terrainMat.needsUpdate = true;
        rockMatA.color.setHex(0xb3855d);
        rockMatB.color.setHex(0x906444);
        rockMatC.color.setHex(0xc8a076);
        grassMat.color.setHex(0x9a8955);
        scene.fog = new THREE.FogExp2(0xe8c79d, 0.018);
        if (sunLight) {
          sunLight.color.setHex(0xffd7a3);
          sunLight.intensity = 2.65;
          sunLight.position.set(-7.5, 6.2, 5.2);
        }
        if (rimLight) {
          rimLight.color.setHex(0xc6d8f2);
          rimLight.intensity = 0.72;
        }
        if (hemiLight) {
          hemiLight.color.setHex(0xffe7c8);
          hemiLight.groundColor.setHex(0xa97b4f);
          hemiLight.intensity = 0.85;
        }
      } else if (theme === "urban") {
        const prevMap = Boolean(asphaltMat.map);
        asphaltMat.map = getUrbanTexture();
        if (prevMap !== Boolean(asphaltMat.map)) asphaltMat.needsUpdate = true;
        scene.fog = new THREE.FogExp2(0xdce5ec, 0.014);
        if (sunLight) {
          sunLight.color.setHex(0xfffaf2);
          sunLight.intensity = 2.4;
          sunLight.position.set(7.0, 10.0, 6.5);
        }
        if (rimLight) {
          rimLight.color.setHex(0xd4e5ff);
          rimLight.intensity = 0.96;
        }
        if (hemiLight) {
          hemiLight.color.setHex(0xeaf4ff);
          hemiLight.groundColor.setHex(0x7c848c);
          hemiLight.intensity = 0.90;
        }
      } else {
        scene.fog = new THREE.FogExp2(0xe9ece8, 0.016);
        if (sunLight) {
          sunLight.color.setHex(0xfffaf0);
          sunLight.intensity = 2.1;
          sunLight.position.set(5.5, 8.5, 6.2);
        }
        if (rimLight) {
          rimLight.color.setHex(0xdce8ff);
          rimLight.intensity = 0.95;
        }
        if (hemiLight) {
          hemiLight.color.setHex(0xffffff);
          hemiLight.groundColor.setHex(0xc8cdc7);
          hemiLight.intensity = 0.95;
        }
      }
    },
    dispose() {
      for (const tex of Object.values(groundTextures)) tex?.dispose();
      urbanTexture?.dispose();
      for (const tex of Object.values(skyTextures)) tex?.dispose();
    },
  };
}
