import * as THREE from "three";
import type { CarId } from "@/data/site";
import { StreetGeometry } from "./streetGeometry";
import { carryStreet, swiftStreet, vitaraStreet } from "./cityStreets";
import { eVitaraStreet, jimnyStreet, sCrossStreet } from "./scenicStreets";
import type { Car3DEnvironmentId } from "@/components/car3d/configurations";

type StreetSetting = {
  draw: (street: StreetGeometry) => void;
  road: string;
  pavement: number;
  sky: string;
  horizon: string;
  ridge: string;
  seed: number;
};

// Road surface, pavement and horizon are chosen together with each street's landmarks.
const streets = {
  jimny:     { draw: jimnyStreet,   road: "#787469", pavement: 0xa6a58b, sky: "#76a6b0", horizon: "#dedfc5", ridge: "#839e90", seed: 187 },
  swift:     { draw: swiftStreet,   road: "#636772", pavement: 0xc7b7a3, sky: "#a0b4cd", horizon: "#f6d8b7", ridge: "#bbb3ab", seed: 274 },
  carry:     { draw: carryStreet,   road: "#776e60", pavement: 0xc4bba7, sky: "#9ab6b0", horizon: "#ebe3c6", ridge: "#adb4a3", seed: 311 },
  "e-vitara": { draw: eVitaraStreet, road: "#858b91", pavement: 0xd3d4d1, sky: "#8baed3", horizon: "#d5e4e8", ridge: "#a7bbbe", seed: 423 },
  vitara:    { draw: vitaraStreet,  road: "#766a68", pavement: 0xcbb9aa, sky: "#b4b5cf", horizon: "#f2ddd0", ridge: "#bcb0ad", seed: 557 },
  "s-cross": { draw: sCrossStreet,  road: "#636d76", pavement: 0xb3bfc0, sky: "#86b4c9", horizon: "#f4e3c9", ridge: "#99a9ad", seed: 691 },
} satisfies Record<CarId, StreetSetting>;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createUrbanRoadTexture(baseColor: string) {
  if (typeof document === "undefined") return null;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const rand = mulberry32(9421);
  // Subtle modern architectural plaza / clean asphalt base
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.6;
    const shade = rand();
    if (shade > 0.65) ctx.fillStyle = "rgba(182, 188, 194, 0.14)";
    else if (shade > 0.3) ctx.fillStyle = "rgba(74, 79, 85, 0.13)";
    else ctx.fillStyle = "rgba(44, 48, 52, 0.14)";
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

function createSkyTexture(theme: Car3DEnvironmentId, carId: CarId) {
  if (typeof document === "undefined") return null;
  const width = 768;
  const height = 384;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const street = streets[carId];
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  if (theme === "urban") {
    grad.addColorStop(0, street.sky);
    grad.addColorStop(0.36, street.sky);
    grad.addColorStop(0.52, street.horizon);
    grad.addColorStop(1, street.ridge);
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

    const rand = mulberry32(street.seed);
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

    // Two low ridgelines leave a quiet horizon behind the modeled landmarks.
    for (const layer of [0, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 4) {
        const angle = x / width * Math.PI * 2;
        const phase = street.seed + layer;
        const ridge = Math.sin(3 * angle + phase) * 3.2 + Math.cos(7 * angle - phase) * 1.6;
        ctx.lineTo(x, height * (0.498 + layer * 0.008) + ridge);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = street.ridge;
      ctx.globalAlpha = 0.24 + layer * 0.16;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export interface ShowroomWorld {
  root: THREE.Group;
  applyTheme(theme: Car3DEnvironmentId, scene: THREE.Scene): void;
  setLights(sun: THREE.DirectionalLight, rim: THREE.DirectionalLight, hemi: THREE.HemisphereLight): void;
  dispose(): void;
}

export function createShowroomWorld(groundY: number, initialTheme: Car3DEnvironmentId, carId: CarId): ShowroomWorld {
  const root = new THREE.Group();
  root.name = "showroom environment";
  const street = streets[carId];

  // Lazy-cache textures so initial mount only builds assets for the active theme.
  let urbanTexture: THREE.CanvasTexture | null | undefined;
  const skyTextures: Partial<Record<Car3DEnvironmentId, THREE.CanvasTexture | null>> = {
    [initialTheme]: createSkyTexture(initialTheme, carId),
  };

  function getUrbanTexture() {
    if (urbanTexture === undefined) urbanTexture = createUrbanRoadTexture(street.road);
    return urbanTexture ?? null;
  }

  function getSkyTexture(theme: Car3DEnvironmentId) {
    if (!(theme in skyTextures)) skyTextures[theme] = createSkyTexture(theme, carId);
    return skyTextures[theme] ?? null;
  }

  // Unlit sky dome
  const skyGeo = new THREE.SphereGeometry(58, 24, 16);
  const skyMat = new THREE.MeshBasicMaterial({
    map: getSkyTexture(initialTheme),
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  sky.name = "sky dome";
  root.add(sky);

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
    map: initialTheme === "urban" ? getUrbanTexture() : null,
  });
  const asphalt = new THREE.Mesh(asphaltGeo, asphaltMat);
  asphalt.position.y = groundY - 0.008;
  urbanGroup.add(asphalt);

  // Batch road markings and sidewalks together in road coordinates.
  const roadside = new StreetGeometry();
  const curbDistance = carId === "e-vitara" || carId === "carry" ? 6.8 : 4.55;
  for (const side of [-1, 1]) {
    roadside.box(0xbab7af, [0.32, 0.14, 76], [side * curbDistance, 0.06, 0]);
    roadside.box(street.pavement, [36, 0.12, 76], [side * (curbDistance + 18.16), 0.063, 0]);
  }

  const paint = 0xd9d9ce;
  if (carId === "swift" || carId === "s-cross") {
    for (let z = -30; z <= 30; z += 4.8) {
      if (carId === "swift" && Math.abs(z + 6.0) < 2) continue;
      roadside.box(paint, [0.12, 0.004, 2], [-2.25, -0.003, z]);
    }
    if (carId === "swift") {
      for (let i = -5; i <= 5; i++) {
        roadside.box(0xe7dfc9, [0.38, 0.004, 1.65], [i * 0.76, -0.003, -6]);
      }
    }
  } else if (carId === "jimny") {
    roadside.box(0xc6bfa1, [0.12, 0.004, 72], [-3.8, -0.003, 0]);
  } else if (carId === "e-vitara" || carId === "carry") {
    for (let z = -18; z <= 18; z += 6) {
      roadside.box(paint, [2.1, 0.004, 0.08], [-5.3, -0.003, z]);
    }
  }

  const pavement = roadside.build();
  pavement.position.y = groundY;
  urbanGroup.add(pavement);

  const scenery = new StreetGeometry();
  street.draw(scenery);
  const landmarks = scenery.build();
  landmarks.rotation.y = THREE.MathUtils.degToRad(36);
  landmarks.position.y = groundY + 0.13;
  urbanGroup.add(landmarks);
  root.add(urbanGroup);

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
      urbanGroup.visible = theme === "urban";
      studioFloor.visible = theme === "studio";
      const prevSky = Boolean(skyMat.map);
      skyMat.map = getSkyTexture(theme);
      if (prevSky !== Boolean(skyMat.map)) skyMat.needsUpdate = true;

      if (theme === "urban") {
        const prevMap = Boolean(asphaltMat.map);
        asphaltMat.map = getUrbanTexture();
        if (prevMap !== Boolean(asphaltMat.map)) asphaltMat.needsUpdate = true;
        scene.fog = new THREE.FogExp2(street.horizon, 0.019);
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
      urbanTexture?.dispose();
      for (const tex of Object.values(skyTextures)) tex?.dispose();
    },
  };
}
