import * as THREE from "three";
import { GroundedSkybox } from "three/addons/objects/GroundedSkybox.js";
import type { CarId } from "@/data/site";
import type { Car3DEnvironmentId } from "@/components/car3d/configurations";
import city from "../../../public/images/showroom/city.webp";
import country from "../../../public/images/showroom/country.webp";
import quarry from "../../../public/images/showroom/quarry.webp";
import trail from "../../../public/images/showroom/trail.webp";
import yard from "../../../public/images/showroom/yard.webp";

export interface ShowroomWorld {
  root: THREE.Group;
  applyTheme(theme: Car3DEnvironmentId, scene: THREE.Scene): void;
  dispose(): void;
}

function location(car: CarId, theme: Exclude<Car3DEnvironmentId, "studio">) {
  if (theme === "sand") return { photo: quarry, angle: 1.7, sun: [-6, 8, 4] };
  if (theme === "urban") {
    if (car === "carry") return { photo: yard, angle: 1.8, sun: [3, 10, 5] };
    return { photo: city, angle: car === "s-cross" ? 2.7 : 1.72, sun: [5, 9, 6] };
  }
  if (car === "jimny") return { photo: trail, angle: 1.65, sun: [5, 7, 6] };
  return { photo: country, angle: car === "vitara" ? 2.6 : 0, sun: [4, 9, 6] };
}

export function createShowroomWorld(
  groundY: number,
  carId: CarId,
  sun: THREE.DirectionalLight,
  onChange: (theme: Car3DEnvironmentId) => void,
  onFailure: () => void,
): ShowroomWorld {
  const root = new THREE.Group();
  const studio = new THREE.Mesh(
    new THREE.CircleGeometry(64, 48).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: 0xe6e9e5 }),
  );
  studio.position.y = groundY - 0.01;
  studio.visible = false;
  root.add(studio);

  const loader = new THREE.TextureLoader();
  const textures = new Map<string, Promise<THREE.Texture>>();
  let backdrop: GroundedSkybox | undefined;
  let active: Car3DEnvironmentId | undefined;
  let disposed = false;

  return {
    root,
    applyTheme(theme, scene) {
      if (active === theme) return;
      active = theme;
      if (theme === "studio") {
        if (backdrop) backdrop.visible = false;
        studio.visible = true;
        scene.background = new THREE.Color(0xe9ece8);
        scene.fog = new THREE.FogExp2(0xe9ece8, 0.022);
        sun.position.set(5.5, 8.5, 6.2);
        onChange(theme);
        return;
      }

      const { photo, angle, sun: light } = location(carId, theme);
      let pending = textures.get(photo.src);
      if (!pending) {
        pending = loader.loadAsync(photo.src).then((texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          return texture;
        });
        textures.set(photo.src, pending);
      }
      void pending.then((texture) => {
        if (disposed || active !== theme) return;
        if (!backdrop) {
          // Project the photographed ground onto the tire contact plane during orbit.
          const height = 6;
          backdrop = new GroundedSkybox(texture, height, 90, 48);
          backdrop.position.y = groundY + height - 0.012;
          backdrop.material.toneMapped = false;
          backdrop.renderOrder = -1;
          root.add(backdrop);
        }
        backdrop.material.map = texture;
        backdrop.rotation.y = angle;
        backdrop.visible = true;
        studio.visible = false;
        scene.background = null;
        scene.fog = null;
        sun.position.set(light[0], light[1], light[2]);
        onChange(theme);
      }).catch(() => {
        if (!disposed && active === theme) onFailure();
      });
    },
    dispose() {
      disposed = true;
      if (backdrop) backdrop.material.map = null;
      for (const pending of textures.values()) void pending.then(texture => texture.dispose(), () => {});
      textures.clear();
    },
  };
}
