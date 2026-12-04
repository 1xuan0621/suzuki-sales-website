import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type XYZ = [number, number, number];

/** Bake the fixed roadside scenery into one colored mesh for the mobile viewer. */
export class StreetGeometry {
  private readonly pieces: THREE.BufferGeometry[] = [];

  add(color: number, geometry: THREE.BufferGeometry, at: XYZ = [0, 0, 0], rotation: XYZ = [0, 0, 0]) {
    geometry.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation)));
    geometry.translate(...at);
    const piece = geometry.index ? geometry.toNonIndexed() : geometry;
    if (piece !== geometry) geometry.dispose();
    piece.deleteAttribute("uv");
    if (!piece.hasAttribute("normal")) piece.computeVertexNormals();
    const tint = new THREE.Color(color);
    const count = piece.getAttribute("position").count;
    const colors = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    for (let i = 0; i < count; i++) colors.setXYZ(i, tint.r, tint.g, tint.b);
    piece.setAttribute("color", colors);
    this.pieces.push(piece);
  }

  /** Place a street segment around the car; its local -Z points away from the car. */
  atBearing(degrees: number, draw: (street: StreetGeometry) => void) {
    const start = this.pieces.length;
    draw(this);
    const radians = THREE.MathUtils.degToRad(degrees);
    for (let i = start; i < this.pieces.length; i++) this.pieces[i].rotateY(radians);
  }

  box(color: number, size: XYZ, at: XYZ, rotation?: XYZ) {
    this.add(color, new THREE.BoxGeometry(...size), at, rotation);
  }

  cylinder(color: number, top: number, bottom: number, height: number, at: XYZ, rotation?: XYZ, segments = 12) {
    this.add(color, new THREE.CylinderGeometry(top, bottom, height, segments), at, rotation);
  }

  beam(color: number, start: XYZ, end: XYZ, width: number, depth = width) {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const direction = b.clone().sub(a);
    const geometry = new THREE.BoxGeometry(width, direction.length(), depth);
    geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize()));
    this.add(color, geometry, a.lerp(b, 0.5).toArray());
  }

  build() {
    const geometry = mergeGeometries(this.pieces);
    for (const piece of this.pieces) piece.dispose();
    return new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  }
}
