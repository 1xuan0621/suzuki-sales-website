import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { CarId } from "@/data/site";
import { maxZoomPercent, minZoomPercent, type Car3DEnvironmentId, type Car3DView } from "@/components/car3d/configurations";
import type { CarModelHandle } from "../car3d/modelParts";
import { createShowroomWorld, type ShowroomWorld } from "./environment";

export type JimnyView = Car3DView;

const viewPresets: Record<Car3DView, { angle: number; elevation: number }> = {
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

function tireContacts(model: THREE.Group, bounds: THREE.Box3) {
  const patches = Array.from({ length: 4 }, () => new THREE.Box2());
  const center = bounds.getCenter(new THREE.Vector3());
  const vertex = new THREE.Vector3();
  const point = new THREE.Vector2();
  model.traverseVisible((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const geometry = object.geometry;
    const box = geometry.boundingBox!.clone().applyMatrix4(object.matrixWorld);
    if (box.min.y > bounds.min.y + 0.012) return;
    const positions = geometry.getAttribute("position");
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld);
      if (vertex.y <= bounds.min.y + 0.012) {
        const quadrant = Number(vertex.x > center.x) + 2 * Number(vertex.z > center.z);
        patches[quadrant].expandByPoint(point.set(vertex.x, vertex.z));
      }
    }
  });
  return patches.filter(patch => !patch.isEmpty()).map(patch => patch.getCenter(new THREE.Vector2()));
}

function contactShadow(size: THREE.Vector3, center: THREE.Vector3, contacts?: THREE.Vector2[]) {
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

  const planeWidth = size.x * 1.62;
  const planeLength = size.z * 1.44;
  if (contacts) {
    oval(64, 128, 49, 92, 0.49);
    for (const contact of contacts) {
      const x = 128 * (0.5 + (contact.x - center.x) / planeWidth);
      const y = 256 * (0.5 + (contact.y - center.z) / planeLength);
      oval(x, y, 10, 10, 0.50);
      oval(x, y, 4.5, 4, 0.82);
    }
  } else {
    oval(64, 130, 64, 124, 0.56);
    for (const x of [33, 95]) {
      for (const y of [67, 184]) oval(x, y, 15, 22, 0.78);
    }
  }

  const texture = new THREE.CanvasTexture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false, toneMapped: false,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(planeWidth, planeLength), material);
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

// The tool owns the renderer and reflection map. Models, event handlers and
// scene geometry still belong to one mount and are released on every switch.
export interface CarSceneSession {
  resources?: {
    renderer: THREE.WebGLRenderer;
    environment: THREE.WebGLRenderTarget;
    dispose: () => void;
  };
}

function createResources(canvas: HTMLCanvasElement, capturePreview: boolean, session?: CarSceneSession) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: capturePreview,
    powerPreference: "high-performance",
  });
  let environment: THREE.WebGLRenderTarget | undefined;
  function dispose() {
    if (session?.resources?.renderer === renderer) session.resources = undefined;
    environment?.dispose();
    renderer.dispose();
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
  }
  try {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    environment = studioEnvironment(renderer);
    const resources = { renderer, environment, dispose };
    if (session) session.resources = resources;
    return resources;
  } catch (error) {
    dispose();
    throw error;
  }
}

export interface CarSceneOptions {
  session?: CarSceneSession;
  initialPaint: Parameters<CarModelHandle["configure"]>[0];
  initialParts: ReadonlySet<string>;
  carId: CarId;
  canvasLabel: string;
  createModel: () => CarModelHandle;
  initialEnvironment: Car3DEnvironmentId;
  capturePreview?: boolean;
  onReady: () => void;
  onFailure: () => void;
  onZoom?: (factor: number) => void;
}

export function mountCarScene(host: HTMLElement, options: CarSceneOptions) {
  const { carId, canvasLabel, initialEnvironment, capturePreview = false, onFailure, onZoom } = options;
  const session = options.session;
  if (session?.resources?.renderer.getContext().isContextLost()) session.resources.dispose();
  const canvas = session?.resources?.renderer.domElement ?? document.createElement("canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", canvasLabel);
  Object.assign(canvas.style, {
    display: "block", width: "100%", height: "100%", touchAction: "none",
    cursor: "grab", outlineOffset: "-4px",
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(27, 1, 0.15, 130);
  const target = new THREE.Vector3();
  const size = new THREE.Vector3();
  const events = new AbortController();

  let handle: CarModelHandle | undefined;
  let world: ShowroomWorld | undefined;
  let renderer: THREE.WebGLRenderer | undefined;
  let resources: CarSceneSession["resources"];
  let observer: ResizeObserver | undefined;
  let disposed = false;
  let failed = false;
  let frame = 0;
  let firstFrame = true;

  let angle = viewPresets.front.angle;
  let goalAngle = angle;
  let elevation = viewPresets.front.elevation;
  let goalElevation = elevation;
  let cameraDistance = 6.8;
  let groundY = 0;
  let lastFrameTime = 0;
  let lastZoomPercent = 100;

  const reducedMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  function dispose() {
    if (disposed) return;
    disposed = true;
    events.abort();
    observer?.disconnect();
    cancelAnimationFrame(frame);
    canvas.remove();
    world?.dispose();
    disposeMeshes(scene);
    renderer?.renderLists.dispose();
    if (!session || failed) resources?.dispose();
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

    frameCamera(camera);

    try {
      renderer.render(scene, camera);
    } catch {
      fail();
      return;
    }

    if (firstFrame) {
      firstFrame = false;
      options.onReady();
    }
    if (animating && !reducedMotion) {
      requestDraw();
    }
  }

  function frameCamera(view: THREE.PerspectiveCamera) {
    let distance = cameraDistance;
    const radians = THREE.MathUtils.degToRad(angle);
    view.position.set(
      Math.sin(radians) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(radians) * Math.cos(elevation),
    );
    if (!capturePreview || carId !== "jimny") {
      const right = frameRight.set(Math.cos(radians), 0, -Math.sin(radians));
      const up = frameUp.crossVectors(view.position, right);
      const slope = Math.tan(THREE.MathUtils.degToRad(view.fov / 2)) * 0.89;
      distance = 0;
      // Both the roof and the wide accessory views must fit at 100% in any aspect ratio.
      for (const point of framingPoints) {
        const relative = frameOffset.subVectors(point, target);
        const depth = relative.dot(view.position);
        distance = Math.max(distance,
          depth + Math.abs(relative.dot(up)) / slope,
          depth + Math.abs(relative.dot(right)) / (slope * view.aspect));
      }
    }
    view.position.multiplyScalar(distance).add(target);
    view.lookAt(target);
  }

  function requestDraw() {
    if (!frame && !disposed && !failed) frame = requestAnimationFrame(renderFrame);
  }

  function setZoom(factor: number) {
    if (disposed || failed || !Number.isFinite(factor)) return;
    const zoom = THREE.MathUtils.clamp(factor, minZoomPercent / 100, maxZoomPercent / 100);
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

  const frameRight = new THREE.Vector3();
  const frameUp = new THREE.Vector3();
  const frameOffset = new THREE.Vector3();
  const framingPoints: THREE.Vector3[] = [];
  const sectionBounds = new WeakMap<THREE.BufferGeometry, THREE.Box3[]>();
  const point = new THREE.Vector3();

  function silhouetteSections(geometry: THREE.BufferGeometry) {
    const cached = sectionBounds.get(geometry);
    if (cached) return cached;
    const box = geometry.boundingBox!;
    // Separate the hood, cabin and bumpers even when their paint shares one draw call.
    const count = Math.max(1, Math.ceil((box.max.z - box.min.z) / 0.36));
    const sections = Array.from({ length: count }, () => new THREE.Box3());
    const positions = geometry.getAttribute("position");
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i);
      const index = Math.min(count - 1, Math.max(0, Math.floor((point.z - box.min.z) / 0.36)));
      sections[index].expandByPoint(point);
    }
    const occupied = sections.filter(section => !section.isEmpty());
    sectionBounds.set(geometry, occupied);
    return occupied;
  }

  const bounds = new THREE.Box3();
  const partBounds = new THREE.Box3();
  let configuredParts = options.initialParts;
  let configuredPaint = options.initialPaint;
  let currentEnvironment = initialEnvironment;

  function fitVisibleModel() {
    if (!handle) return;
    bounds.makeEmpty();
    framingPoints.length = 0;
    handle.model.updateWorldMatrix(true, true);
    handle.model.traverseVisible((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      if (!part.geometry.boundingBox) part.geometry.computeBoundingBox();
      partBounds.copy(part.geometry.boundingBox!).applyMatrix4(part.matrixWorld);
      bounds.union(partBounds);
      // Transform the cached corners, including Jimny's moving body and suspension.
      for (const box of silhouetteSections(part.geometry)) {
        for (const x of [box.min.x, box.max.x]) {
          for (const y of [box.min.y, box.max.y]) {
            for (const z of [box.min.z, box.max.z]) {
              framingPoints.push(new THREE.Vector3(x, y, z).applyMatrix4(part.matrixWorld));
            }
          }
        }
      }
    });
    bounds.getSize(size);
    bounds.getCenter(target);
    target.y = bounds.min.y + size.y * 0.48;
  }

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!renderer || !width || !height) return;
    // Extend the poster above and below the original 16:9 frame without moving
    // the camera. The viewer itself always frames the actual display area.
    const framingHeight = capturePreview ? width * 9 / 16 : height;
    const aspect = width / framingHeight;
    const footprint = Math.hypot(size.x, size.z);
    const fillFactor = 0.59;
    const halfHeight = fillFactor * Math.max(size.y * 1.15, footprint / Math.max(aspect, 0.9));
    const lensSlope = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    cameraDistance = Math.max(5.4, halfHeight / lensSlope + 0.55);
    if (capturePreview) {
      camera.setViewOffset(width, framingHeight, 0, (framingHeight - height) / 2, width, height);
    } else {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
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
    if (event.pointerType === "mouse") canvas.focus({ preventScroll: true });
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

  // Smooth wheel & trackpad zoom directly on the 3D canvas.
  canvas.addEventListener("wheel", (event) => {
    if (!event.deltaY || !event.cancelable || document.activeElement !== canvas) return;
    event.preventDefault();
    let pixels = event.deltaY;
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) pixels *= 16;
    if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) pixels *= host.clientHeight;
    const sensitivity = event.ctrlKey ? 0.012 : 0.0018;
    setZoom(camera.zoom * Math.exp(-THREE.MathUtils.clamp(pixels, -250, 250) * sensitivity));
  }, activeGestureOptions);

  function setView(view: Car3DView) {
    endDrag();
    setZoom(1);
    const preset = viewPresets[view];
    goalAngle = angle + normalizeAngleDelta(angle, preset.angle);
    goalElevation = preset.elevation;
    requestDraw();
  }

  function resetView() {
    setView("front");
  }

  canvas.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      canvas.blur();
    } else if (event.key === "ArrowLeft") {
      goalAngle -= 15;
    } else if (event.key === "ArrowRight") {
      goalAngle += 15;
    } else if (event.key === "ArrowUp") {
      goalElevation = THREE.MathUtils.clamp(goalElevation + THREE.MathUtils.degToRad(10), MIN_ELEVATION, MAX_ELEVATION);
    } else if (event.key === "ArrowDown") {
      goalElevation = THREE.MathUtils.clamp(goalElevation - THREE.MathUtils.degToRad(10), MIN_ELEVATION, MAX_ELEVATION);
    } else if (event.key === "r" || event.key === "R" || event.key === "Home") {
      resetView();
    } else {
      return;
    }
    event.preventDefault();
    requestDraw();
  }, listenerOptions);

  canvas.addEventListener("webglcontextlost", fail, listenerOptions);

  try {
    resources = session?.resources ?? createResources(canvas, capturePreview, session);
    renderer = resources.renderer;
    renderer.setPixelRatio(capturePreview ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    // The model and sun are static during an orbit. Refresh the shadow map on configuration changes.
    renderer.shadowMap.enabled = carId !== "jimny";
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    scene.environment = resources.environment.texture;
    scene.environmentIntensity = 0.62;

    const sun = new THREE.DirectionalLight(0xfffaf0, 2.25);
    sun.position.set(6.5, 9.5, 6.2);
    const rim = new THREE.DirectionalLight(0xd4e5ff, 0.95);
    rim.position.set(-5.5, 4.5, -4.0);
    const hemi = new THREE.HemisphereLight(0xf2f7ff, 0x9fa39e, 0.92);
    if (carId !== "jimny") {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      Object.assign(sun.shadow.camera, { left: -3.8, right: 3.8, top: 3.8, bottom: -3.8, near: 1, far: 26 });
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.normalBias = 0.008;
      sun.shadow.bias = -0.00025;
    }
    scene.add(sun, rim, hemi);

    handle = options.createModel();
    // Shared links may include a charging stand or a rack. Only the stock car
    // defines the contact shadow, just as when these options are added later.
    handle.configure(configuredPaint, new Set());
    scene.add(handle.model);

    fitVisibleModel();
    groundY = bounds.min.y;
    const contacts = carId === "jimny" ? undefined : tireContacts(handle.model, bounds);
    const shadow = contactShadow(size, target, contacts);
    shadow.position.set(target.x, groundY - 0.003, target.z);
    scene.add(shadow);
    if (configuredParts.size) {
      handle.configure(configuredPaint, configuredParts);
      fitVisibleModel();
    }
    if (carId !== "jimny") {
      handle.model.traverse((part) => {
        if (!(part instanceof THREE.Mesh)) return;
        part.castShadow = !part.material.transparent;
        part.receiveShadow = part.castShadow;
      });
      const floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(16, 16),
        new THREE.ShadowMaterial({ opacity: 0.085, transparent: true, depthWrite: false }));
      floorShadow.receiveShadow = true;
      floorShadow.rotation.x = -Math.PI / 2;
      floorShadow.position.y = groundY - 0.005;
      scene.add(floorShadow);
    }

    world = createShowroomWorld(groundY, initialEnvironment, carId);
    world.setLights(sun, rim, hemi);
    scene.add(world.root);
    world.applyTheme(initialEnvironment, scene);
    canvas.dataset.environment = initialEnvironment;

    host.appendChild(canvas);
    observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
  } catch {
    fail();
  }

  return {
    setView,
    resetView,
    setZoom,
    setEnvironment(envId: Car3DEnvironmentId) {
      if (!world || disposed || failed || currentEnvironment === envId) return;
      currentEnvironment = envId;
      world.applyTheme(envId, scene);
      canvas.dataset.environment = envId;
      if (renderer) renderer.shadowMap.needsUpdate = true;
      requestDraw();
    },
    setConfiguration(
      paint: { hex: string; secondaryHex?: string; custom?: boolean },
      accessories: ReadonlySet<string>,
    ) {
      if (!handle || disposed || failed) return;
      if (paint === configuredPaint && accessories === configuredParts) return;
      configuredPaint = paint;
      handle.configure(paint, accessories);
      if (configuredParts !== accessories) {
        configuredParts = accessories;
        if (renderer) renderer.shadowMap.needsUpdate = true;
        fitVisibleModel();
        resize();
      }
      requestDraw();
    },
    captureSnapshot(): HTMLCanvasElement | null {
      if (!renderer || disposed || failed) return null;
      // Render a full vehicle, reserving space for the title and details.
      // Read the drawing buffer before returning it to its normal size.
      const width = 1200;
      const height = 675;
      const view = camera.clone();
      view.zoom = 1;
      view.setViewOffset(width, height - 212, 0, -86, width, height);
      frameCamera(view);
      const size = renderer.getSize(new THREE.Vector2());
      const ratio = renderer.getPixelRatio();
      const snapshot = document.createElement("canvas");
      snapshot.width = width;
      snapshot.height = height;
      const context = snapshot.getContext("2d");
      if (!context) return null;
      try {
        renderer.setDrawingBufferSize(width, height, 1);
        renderer.render(scene, view);
        context.drawImage(canvas, 0, 0);
        return snapshot;
      } catch {
        return null;
      } finally {
        renderer.setDrawingBufferSize(size.x, size.y, ratio);
        requestDraw();
      }
    },
    dispose,
  };
}
