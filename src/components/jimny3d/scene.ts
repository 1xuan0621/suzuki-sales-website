import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { JimnyAccessoryId, JimnyEnvironmentId } from "./configuration";
import { createOffroadWorld, type OffroadWorld } from "./environment";
import { configureJimny, createJimny } from "./model";

export type JimnyView = "front" | "side" | "rear" | "roof";

const viewPresets: Record<JimnyView, { angle: number; elevation: number }> = {
  front: { angle: 36, elevation: THREE.MathUtils.degToRad(9.5) },
  side: { angle: 90, elevation: THREE.MathUtils.degToRad(8) },
  rear: { angle: 208, elevation: THREE.MathUtils.degToRad(10) },
  roof: { angle: 42, elevation: THREE.MathUtils.degToRad(46) },
};

const MIN_ELEVATION = THREE.MathUtils.degToRad(4);
const MAX_ELEVATION = THREE.MathUtils.degToRad(84);

function normalizeAngleDelta(from: number, to: number) {
  let delta = ((to - from) % 360 + 540) % 360 - 180;
  if (delta < -180) delta += 360;
  return delta;
}

function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const room = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  try {
    return generator.fromScene(room, 0, 0.1, 100, { size: 64 });
  } finally {
    room.dispose();
    generator.dispose();
  }
}

function contactShadow(size: THREE.Vector3) {
  const image = document.createElement("canvas");
  image.width = 128;
  image.height = 256;
  const ctx = image.getContext("2d")!;

  function oval(x: number, y: number, width: number, height: number, opacity: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, height);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, `rgba(18, 20, 16, ${opacity})`);
    grad.addColorStop(0.55, `rgba(18, 20, 16, ${opacity * 0.62})`);
    grad.addColorStop(1, "rgba(18, 20, 16, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  // Rich soft ambient occlusion + tire contact shadow (zero per-frame shadow-map cost!)
  oval(64, 130, 64, 124, 0.56);
  for (const x of [33, 95]) {
    for (const y of [67, 184]) oval(x, y, 15, 22, 0.78);
  }

  const texture = new THREE.CanvasTexture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false, toneMapped: false,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(size.x * 1.62, size.z * 1.44), material);
  shadow.rotation.x = -Math.PI / 2;
  return shadow;
}

function disposeMeshes(scene: THREE.Scene) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  scene.traverse((object) => {
    if (object instanceof THREE.Light) {
      object.dispose();
      return;
    }
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    const used: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of used) materials.add(material);
    if (object instanceof THREE.InstancedMesh) object.dispose();
  });
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) textures.add(value);
    }
    material.dispose();
  }
  for (const texture of textures) texture.dispose();
  for (const geometry of geometries) geometry.dispose();
}

export interface JimnySceneCallbacks {
  onFailure: () => void;
  onOrbit?: () => void;
  onReset?: () => void;
  onZoom?: (factor: number) => void;
}

export function mountJimnyScene(host: HTMLElement, callbacks: JimnySceneCallbacks) {
  const { onFailure, onOrbit, onReset, onZoom } = callbacks;
  const canvas = document.createElement("canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Jimny 3D 車身視角，可拖曳上下左右 360 度旋轉，滾輪或雙指縮放，支援方向鍵操作");
  Object.assign(canvas.style, {
    display: "block", width: "100%", height: "100%", touchAction: "none",
    cursor: "grab", outlineOffset: "-4px",
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(27, 1, 0.15, 130);
  const target = new THREE.Vector3();
  const size = new THREE.Vector3();
  const events = new AbortController();

  let model: THREE.Group | undefined;
  let world: OffroadWorld | undefined;
  let renderer: THREE.WebGLRenderer | undefined;
  let environment: THREE.WebGLRenderTarget | undefined;
  let observer: ResizeObserver | undefined;
  let disposed = false;
  let failed = false;
  let frame = 0;

  let angle = viewPresets.front.angle;
  let goalAngle = angle;
  let elevation = viewPresets.front.elevation;
  let goalElevation = elevation;
  let cameraDistance = 6.8;
  let groundY = 0;
  let lastFrameTime = 0;
  let lastZoomPercent = 100;
  let presetActive = true;

  const reducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  function notifyOrbited() {
    if (presetActive) {
      presetActive = false;
      onOrbit?.();
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    events.abort();
    observer?.disconnect();
    cancelAnimationFrame(frame);
    canvas.remove();
    world?.dispose();
    disposeMeshes(scene);
    environment?.dispose();
    renderer?.dispose();
    if (renderer && !renderer.getContext().isContextLost()) renderer.forceContextLoss();
  }

  function fail() {
    if (disposed || failed) return;
    failed = true;
    queueMicrotask(() => {
      if (disposed) return;
      dispose();
      onFailure();
    });
  }

  function renderFrame(now: number) {
    frame = 0;
    if (!renderer || disposed || failed || !host.clientWidth || !host.clientHeight) return;

    const dAngle = goalAngle - angle;
    const dElev = goalElevation - elevation;
    const animating = !drag?.active && (Math.abs(dAngle) > 0.04 || Math.abs(dElev) > 0.0008);

    if (animating) {
      const dt = lastFrameTime ? Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000)) : 1 / 60;
      lastFrameTime = now;
      const ease = reducedMotion ? 1 : 1 - Math.exp(-12 * dt);
      angle += dAngle * ease;
      elevation += dElev * ease;
    } else {
      angle = goalAngle;
      elevation = goalElevation;
      lastFrameTime = 0;
    }

    const radians = THREE.MathUtils.degToRad(angle);
    camera.position.set(
      Math.sin(radians) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(radians) * Math.cos(elevation),
    ).multiplyScalar(cameraDistance).add(target);
    camera.lookAt(target);

    try {
      renderer.render(scene, camera);
    } catch {
      fail();
      return;
    }

    if (animating && !reducedMotion) {
      requestDraw();
    }
  }

  function requestDraw() {
    if (!frame && !disposed && !failed) frame = requestAnimationFrame(renderFrame);
  }

  function setZoom(factor: number) {
    if (disposed || failed || !Number.isFinite(factor)) return;
    const zoom = THREE.MathUtils.clamp(factor, 0.75, 2.0);
    if (zoom === camera.zoom) return;
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    const nextPercent = Math.round(zoom * 100);
    if (nextPercent !== lastZoomPercent) {
      lastZoomPercent = nextPercent;
      onZoom?.(zoom);
    }
    requestDraw();
  }

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!renderer || !width || !height) return;
    const aspect = width / height;
    const footprint = Math.hypot(size.x, size.z);
    const halfHeight = 0.62 * Math.max(size.y * 1.15, footprint / Math.max(aspect, 0.9));
    const lensSlope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.aspect = aspect;
    cameraDistance = Math.max(5.4, halfHeight / lensSlope + 0.55);
    camera.updateProjectionMatrix();
    const pixelRatio = renderer.getPixelRatio();
    if (canvas.width !== Math.floor(width * pixelRatio) || canvas.height !== Math.floor(height * pixelRatio)) {
      renderer.setSize(width, height, false);
    }
    requestDraw();
  }

  let pinch: { distance: number; zoom: number } | undefined;
  let drag: {
    id: number;
    x: number;
    y: number;
    startAngle: number;
    startElevation: number;
    active: boolean;
  } | undefined;

  const endDrag = () => {
    if (!drag) return;
    const { id } = drag;
    drag = undefined;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    canvas.style.cursor = "grab";
  };

  const listenerOptions = { signal: events.signal };

  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || pinch) return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      startAngle: angle,
      startElevation: elevation,
      active: false,
    };
    canvas.setPointerCapture(event.pointerId);
  }, listenerOptions);

  canvas.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 3) return;
      drag.active = true;
      canvas.style.cursor = "grabbing";
      notifyOrbited();
    }
    // Direct 1:1 cursor tracking coalesced to VSync: zero rubber-band lag, zero React re-renders.
    const nextAngle = drag.startAngle - dx * 260 / Math.max(240, canvas.clientWidth);
    const nextElevation = THREE.MathUtils.clamp(
      drag.startElevation + dy * (Math.PI * 0.72) / Math.max(220, canvas.clientHeight),
      MIN_ELEVATION,
      MAX_ELEVATION,
    );
    angle = nextAngle;
    goalAngle = nextAngle;
    elevation = nextElevation;
    goalElevation = nextElevation;
    requestDraw();
  }, listenerOptions);

  for (const name of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
    canvas.addEventListener(name, (event) => {
      if (drag?.id === event.pointerId) endDrag();
    }, listenerOptions);
  }

  const touchDistance = (touches: TouchList) =>
    Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
  const activeGestureOptions = { ...listenerOptions, passive: false };
  function updateFingers(event: TouchEvent) {
    pinch = undefined;
    if (event.targetTouches.length === 2) {
      if (event.cancelable) event.preventDefault();
      endDrag();
      const distance = touchDistance(event.targetTouches);
      if (distance > 0) pinch = { distance, zoom: camera.zoom };
    }
  }
  for (const name of ["touchstart", "touchend", "touchcancel"] as const) {
    canvas.addEventListener(name, updateFingers, activeGestureOptions);
  }
  canvas.addEventListener("touchmove", (event) => {
    if (!pinch || event.targetTouches.length !== 2) return;
    if (event.cancelable) event.preventDefault();
    setZoom(pinch.zoom * touchDistance(event.targetTouches) / pinch.distance);
  }, activeGestureOptions);

  // Smooth wheel & trackpad zoom directly on the 3D canvas (restored from original silky behavior).
  canvas.addEventListener("wheel", (event) => {
    if (!event.deltaY || !event.cancelable) return;
    event.preventDefault();
    let pixels = event.deltaY;
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) pixels *= 16;
    if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) pixels *= host.clientHeight;
    const sensitivity = event.ctrlKey ? 0.012 : 0.0018;
    setZoom(camera.zoom * Math.exp(-THREE.MathUtils.clamp(pixels, -250, 250) * sensitivity));
  }, activeGestureOptions);

  canvas.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      goalAngle -= 15;
      notifyOrbited();
    } else if (event.key === "ArrowRight") {
      goalAngle += 15;
      notifyOrbited();
    } else if (event.key === "ArrowUp") {
      goalElevation = THREE.MathUtils.clamp(goalElevation + THREE.MathUtils.degToRad(10), MIN_ELEVATION, MAX_ELEVATION);
      notifyOrbited();
    } else if (event.key === "ArrowDown") {
      goalElevation = THREE.MathUtils.clamp(goalElevation - THREE.MathUtils.degToRad(10), MIN_ELEVATION, MAX_ELEVATION);
      notifyOrbited();
    } else if (event.key === "r" || event.key === "R" || event.key === "Home") {
      presetActive = true;
      goalAngle = angle + normalizeAngleDelta(angle, viewPresets.front.angle);
      goalElevation = viewPresets.front.elevation;
      setZoom(1);
      event.preventDefault();
      onReset?.();
      requestDraw();
      return;
    } else {
      return;
    }
    event.preventDefault();
    requestDraw();
  }, listenerOptions);

  canvas.addEventListener("webglcontextlost", fail, listenerOptions);

  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    // Baked soft ground shadow eliminates per-pixel PCF shadow-map sampling for silky 360° orbit.
    renderer.shadowMap.enabled = false;

    environment = studioEnvironment(renderer);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.62;

    const sun = new THREE.DirectionalLight(0xfff5e2, 2.35);
    sun.position.set(6.5, 9.5, 6.0);
    const rim = new THREE.DirectionalLight(0xcbe0ff, 0.88);
    rim.position.set(-5.5, 4.5, -4.0);
    const hemi = new THREE.HemisphereLight(0xdfeeff, 0x8a7d65, 0.82);
    scene.add(sun, rim, hemi);

    model = createJimny();
    scene.add(model);

    model.updateWorldMatrix(true, true);
    const bounds = new THREE.Box3();
    const partBounds = new THREE.Box3();
    model.traverseVisible((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      part.geometry.computeBoundingBox();
      bounds.union(partBounds.copy(part.geometry.boundingBox!).applyMatrix4(part.matrixWorld));
    });
    bounds.getSize(size);
    bounds.getCenter(target);
    groundY = bounds.min.y;
    target.y = groundY + size.y * 0.48;

    const shadow = contactShadow(size);
    shadow.position.set(target.x, groundY - 0.003, target.z);
    scene.add(shadow);

    world = createOffroadWorld(groundY);
    world.setLights(sun, rim, hemi);
    world.applyTheme("trail", scene);
    scene.add(world.root);

    host.appendChild(canvas);
    observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
  } catch {
    fail();
  }

  return {
    setView(view: JimnyView) {
      endDrag();
      presetActive = true;
      const preset = viewPresets[view];
      goalAngle = angle + normalizeAngleDelta(angle, preset.angle);
      goalElevation = preset.elevation;
      requestDraw();
    },
    resetView() {
      endDrag();
      presetActive = true;
      goalAngle = angle + normalizeAngleDelta(angle, viewPresets.front.angle);
      goalElevation = viewPresets.front.elevation;
      setZoom(1);
      requestDraw();
    },
    setZoom,
    setEnvironment(envId: JimnyEnvironmentId) {
      if (!world || disposed || failed) return;
      world.applyTheme(envId, scene);
      requestDraw();
    },
    setConfiguration(
      paint: { hex: string; secondaryHex?: string; custom?: boolean },
      accessories: ReadonlySet<JimnyAccessoryId>,
    ) {
      if (!model || disposed || failed) return;
      configureJimny(model, paint, accessories);
      requestDraw();
    },
    dispose,
  };
}
