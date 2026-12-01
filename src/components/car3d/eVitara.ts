import * as THREE from "three";
import {
  addPlates,
  addRoofBox,
  addSuzukiBadge,
  baseMaterials,
  batchParts,
  box,
  disk,
  part,
  type Point,
  type Position,
  rod,
} from "./primitives";
import { addSideMirrors, addSideSteps, buildOption, type CarModelHandle } from "./modelParts";
import { bodywork, panel, stroke } from "./unibody";

export function createEVitara(): CarModelHandle {
  const m = baseMaterials(0x596249);
  const shell = new THREE.Group();
  m.clearLens.opacity = 0.10;
  m.clearLens.roughness = 0.21;
  const lampBack = m.black.clone();
  lampBack.name = "EV headlamp housing";
  lampBack.color.setHex(0x222831);
  lampBack.roughness = 0.42;
  const car = bodywork(shell, m, {
    // e VITARA, 4,275 × 1,800 × 1,635 mm, 2,700 mm wheelbase.
    belt: [
      [-2.1375, 0.785, 1.123],
      [-1.887, 0.852, 1.147],
      [-1.40, 0.874, 1.155],
      [-0.95, 0.857, 1.096],
      [-0.22, 0.851, 1.044],
      [0.5, 0.850, 1.052],
      [0.96, 0.868, 1.070],
      [1.45, 0.869, 1.017],
      [1.85, 0.859, 0.985],
      [2.1375, 0.815, 0.964],
    ],
    floor: 0.245,
    axles: [-1.36, 1.34],
    tire: 0.348,
    tireWidth: 0.225,
    rim: 0.229,
    track: 1.55,
    opening: 0.394,
    angular: true,
    endSweep: [0.284, 0.353],
    cabin: [
      [-2.012, -1.654, 0.633, 1.515],
      [-1.48, -1.199, 0.707, 1.572],
      [-0.60, -0.60, 0.719, 1.595],
      [0.22, -0.08, 0.72, 1.598],
      [0.97, 0.284, 0.649, 1.554],
    ],
  });
  const front = car.face(1), rear = car.face(-1);
  panel(
    shell,
    m.glossBlack,
    front,
    [[-0.551, 0.896], [0.551, 0.896], [0.522, 0.813], [-0.522, 0.813]],
    [0, 0, 1],
    0.007,
  );
  panel(shell, m.black, front, [[-0.125, 0.907], [0.125, 0.907], [0.154, 0.822], [0.09, 0.697], [-0.084, 0.697], [-0.154, 0.822]], [
    0,
    0,
    1,
  ], 0.012);
  addSuzukiBadge(shell, m.chrome, front(0, 0.813, 0.028), 0.113);
  // Broad moulded bumper, hexagonal lower intake and separate outboard fog recesses.
  panel(
    shell,
    m.trim,
    front,
    [[-1, 0], [-1, 0.42], [-0.845, 0.48], [-0.552, 0.568], [0.552, 0.568], [0.845, 0.48], [1, 0.42], [1, 0]],
    [0, 0, 1],
    0.009,
  );
  panel(
    shell,
    m.glossBlack,
    front,
    [
      [-0.935, 0.108],
      [-0.824, 0.259],
      [-0.570, 0.487],
      [0.570, 0.487],
      [0.824, 0.259],
      [0.935, 0.108],
      [0.815, 0.085],
      [0.598, 0.202],
      [-0.598, 0.202],
      [-0.815, 0.085],
    ],
    [0, 0, 1],
    0.014,
  );
  panel(shell, m.black, front, [[-0.672, 0.038], [-0.631, 0.179], [-0.468, 0.394], [0.468, 0.394], [0.631, 0.179], [0.672, 0.038]], [
    0,
    0,
    1,
  ], 0.020);
  for (const v of [0.103, 0.18, 0.255]) {
    stroke(shell, m.trim, front, [[-0.555 + v * 0.24, v], [0, v], [0.555 - v * 0.24, v]], 0.011, 0.027);
  }
  stroke(shell, m.trim, front, [[-0.94, 0.059], [-0.726, 0.025], [0.726, 0.025], [0.94, 0.059]], 0.016, 0.015);
  panel(
    shell,
    m.glossBlack,
    rear,
    [
      [-1, 0.869],
      [-0.785, 0.91],
      [-0.523, 0.882],
      [0.523, 0.882],
      [0.785, 0.91],
      [1, 0.869],
      [0.929, 0.70],
      [0.617, 0.706],
      [0.507, 0.758],
      [-0.507, 0.758],
      [-0.617, 0.706],
      [-0.929, 0.70],
    ],
    [0, 0, -1],
    0.006,
  );
  stroke(
    shell,
    m.tailLed,
    rear,
    [[-0.95, 0.837], [-0.75, 0.851], [-0.50, 0.823], [0.50, 0.823], [0.75, 0.851], [0.95, 0.837]],
    0.008,
    0.014,
  );
  addSuzukiBadge(shell, m.chrome, rear(0, 0.676, 0.011), 0.081, true);
  panel(
    shell,
    m.trim,
    rear,
    [[-1, 0], [-1, 0.343], [-0.79, 0.35], [-0.51, 0.424], [0.51, 0.424], [0.79, 0.35], [1, 0.343], [1, 0]],
    [0, 0, -1],
    0.009,
  );
  panel(shell, m.black, rear, [[-0.68, 0.128], [-0.494, 0.336], [0.494, 0.336], [0.68, 0.128], [0.59, 0.092], [-0.59, 0.092]], [
    0,
    0,
    -1,
  ], 0.014);
  for (const sign of [-1, 1] as const) {
    const mirror = (pts: Point[]): Point[] => pts.map(([u, v]) => [sign * u, v]);
    const flank = car.side(sign), glass = car.cabinSide(sign);
    const bumper = (u: number, v: number, d: number) =>
      front(
        u,
        v,
        d +
          0.056 * Math.sin(Math.PI * Math.max(0, Math.min(1, (Math.abs(u) - 0.43) / 0.54))) *
            Math.exp(-Math.pow((v - 0.28) / 0.23, 2)),
      );
    panel(
      shell,
      m.trim,
      bumper,
      mirror([[0.453, 0.49], [0.58, 0.523], [0.91, 0.394], [0.977, 0.291], [0.924, 0.147], [0.833, 0.133], [0.73, 0.211]]),
      [0, 0, 1],
      0.015,
      0.031,
    );
    panel(
      shell,
      m.glossBlack,
      bumper,
      mirror([[0.569, 0.466], [0.864, 0.365], [0.921, 0.287], [0.866, 0.205], [0.809, 0.206], [0.732, 0.271]]),
      [0, 0, 1],
      0.023,
      0.028,
    );
    const optics = car.headlamp(sign);
    const outward: Position = [sign, 0, 1];
    const lamp: Point[] = [
      [0.483, 0.895],
      [0.57, 0.965],
      [0.91, 0.989],
      [1.14, 0.986],
      [1.19, 0.968],
      [1.08, 0.877],
      [0.947, 0.790],
      [0.820, 0.681],
      [0.638, 0.654],
    ];
    panel(shell, lampBack, optics, lamp, outward, 0.006, 0.019, 0.023);
    panel(shell, m.alloyDark, optics, [[0.622, 0.856], [0.876, 0.913], [0.838, 0.783], [0.708, 0.733]], outward, 0.008, 0.019, 0.03);
    panel(
      shell,
      m.drl,
      optics,
      [[0.495, 0.905], [0.683, 0.925], [1.123, 0.968], [1.162, 0.963], [1.111, 0.944], [0.683, 0.895], [0.502, 0.881]],
      outward,
      0.010,
      0.006,
      0.018,
    );
    panel(
      shell,
      m.drl,
      optics,
      [[0.616, 0.857], [0.641, 0.858], [0.683, 0.732], [0.812, 0.758], [0.867, 0.793], [0.828, 0.728], [0.665, 0.694]],
      outward,
      0.010,
      0.006,
      0.02,
    );
    stroke(shell, m.silver, optics, [[0.722, 0.836], [0.797, 0.846]], 0.006, 0.012);
    panel(shell, m.clearLens, optics, lamp, outward, 0.016, 0.019, 0.023);
    stroke(shell, m.silver, front, mirror([[0.485, 0.155], [0.553, 0.154]]), 0.018, 0.030);
    const lens: Point[] = [[0.592, 0.839], [0.68, 0.872], [0.939, 0.886], [0.893, 0.736], [0.654, 0.736]];
    panel(shell, m.red, rear, mirror(lens), [0, 0, -1], 0.013);
    for (const u of [0.657, 0.752, 0.844]) {
      stroke(shell, m.tailLed, rear, mirror([[u - 0.018, 0.814], [u, 0.757], [u + 0.047, 0.779]]), 0.008, 0.022);
    }
    panel(shell, m.glossBlack, flank, [[-2.1375, 1.018], [-1.88, 1.068], [-1.75, 1.05], [-1.873, 0.951], [-2.1375, 0.904]], [
      sign,
      0,
      0,
    ]);
    stroke(shell, m.tailLed, flank, [[-2.1375, 0.985], [-1.901, 1.034], [-1.808, 1.039]], 0.010, 0.009);
    stroke(shell, m.tailLed, rear, mirror([[0.799, 0.268], [0.934, 0.266]]), 0.013, 0.016);
    stroke(shell, m.trim, car.deck, [[sign * 0.832, 0.97], [sign * 0.79, 1.31], [sign * 0.751, 1.73], [sign * 0.796, 2.067]], 0.004);
    // High rear handle integrated into the painted C-pillar.
    panel(shell, m.paint, glass, [[0, 0], [0.24, 0.003], [0.291, 0.16], [0.217, 0.89], [0.125, 1], [0, 1]], [sign, 0, 0], 0.008);
    panel(
      shell,
      m.glossBlack,
      glass,
      [[0.132, 0.034], [0.246, 0.050], [0.274, 0.171], [0.21, 0.87], [0.188, 0.885]],
      [sign, 0, 0],
      0.012,
    );
    stroke(shell, m.alloyDark, glass, [[0.238, 0.165], [0.225, 0.385]], 0.009, 0.021);
    panel(shell, m.glossBlack, glass, [[0.486, 0], [0.531, 0], [0.569, 1], [0.513, 1]], [sign, 0, 0], 0.009);
    stroke(shell, m.trim, flank, [[-0.49, 1.068], [-0.455, 0.882], [-0.444, 0.526], [-0.481, 0.363]], 0.0045, 0.004);
    stroke(shell, m.trim, flank, [[-1.44, 1.123], [-1.397, 0.989], [-1.208, 0.888], [-1.02, 0.817], [-0.844, 0.646]], 0.0045, 0.004);
    stroke(
      shell,
      m.trim,
      flank,
      [[0.942, 1.06], [0.787, 0.848], [0.762, 0.608], [0.711, 0.387], [-0.475, 0.367], [-0.845, 0.422]],
      0.0045,
      0.004,
    );
    panel(
      shell,
      m.trim,
      flank,
      [[-0.949, 0.362], [-0.778, 0.493], [-0.419, 0.572], [0.571, 0.497], [0.841, 0.361], [0.856, 0.292], [-0.959, 0.288]],
      [sign, 0, 0],
      0.011,
      0.03,
    );
    stroke(shell, m.alloyDark, flank, [[-0.79, 0.438], [-0.46, 0.508], [0.55, 0.443], [0.715, 0.381]], 0.009, 0.016);
    stroke(shell, m.glossBlack, flank, [[-0.374, 0.965], [-0.228, 0.965]], 0.016, 0.012);
    stroke(shell, m.paint, flank, [[-0.372, 0.978], [-0.333, 0.991], [-0.224, 0.984]], 0.013, 0.028);
  }
  addSideMirrors(shell, m.glossBlack, m.glossBlack, m, 0.82, 1.098, 0.631);
  addPlates(shell, "e VITARA", front(0, 0.315, 0.034), rear(0, 0.238, 0.022));
  const roofLip = (
    x: number,
    v: number,
    d: number,
  ): Position => [x * 0.664, 1.531 - 0.026 * x * x + 0.012 * v + d, -1.61 - 0.172 * v + 0.04 * x * x];
  panel(shell, m.roofPaint, roofLip, [[-1, 0], [-0.943, 1], [0.943, 1], [1, 0]], [0, 1, 0], 0.007, 0.032);
  stroke(shell, m.glossBlack, roofLip, [[-0.925, 1], [0, 1], [0.925, 1]], 0.015, 0.002);
  stroke(shell, m.tailLed, roofLip, [[-0.36, 1], [0.36, 1]], 0.008, 0.003);
  const port = car.side(1);
  const door: Point[] = [[1.072, 0.993], [1.26, 0.971], [1.266, 0.823], [1.073, 0.834], [1.072, 0.993]];
  stroke(shell, m.trim, port, door, 0.004, 0.009);
  const options = {
    charging: buildOption("e VITARA charging", m, (g) => {
      panel(g, m.black, port, door.slice(0, -1), [1, 0, 0], 0.015);
      const socket = port(1.174, 0.900, 0.020);
      const collar = disk(g, m.black, 0.048, 0.052, socket);
      collar.rotation.y = Math.PI / 2;
      box(g, m.paint, [0.179, 0.155, 0.015], [socket[0] + 0.084, 0.907, socket[2] + 0.089], 0.022);
      rod(g, m.alloyDark, socket, [socket[0] + 0.088, 0.899, socket[2]], 0.036);
      const grip: Position = [socket[0] + 0.145, 0.81, socket[2] - 0.017];
      rod(g, m.black, [socket[0] + 0.065, 0.90, socket[2]], grip, 0.031);
      const cable = new THREE.CatmullRomCurve3(
        [grip, [1.18, 0.42, 1.17], [1.31, 0.034, 1.03], [1.49, 0.028, 0.91], [1.64, 0.089, 1.14], [1.70, 0.62, 1.53], [
          1.69,
          0.91,
          1.57,
        ]].map((p) => new THREE.Vector3(...p as Position)),
      );
      part(g, new THREE.TubeGeometry(cable, 44, 0.013, 7, false), m.black);
      box(g, m.trim, [0.27, 0.05, 0.22], [1.69, 0.025, 1.59], 0.018);
      box(g, m.silver, [0.11, 0.74, 0.106], [1.69, 0.40, 1.61], 0.019);
      box(g, m.trim, [0.225, 0.40, 0.16], [1.69, 0.945, 1.61], 0.036);
      box(g, m.glossBlack, [0.13, 0.112, 0.014], [1.69, 1.01, 1.525], 0.012);
      box(g, m.cyan, [0.073, 0.009, 0.014], [1.69, 1.006, 1.516], 0.002);
    }),
    roofBox: buildOption("e VITARA roof box", m, (g) => {
      addRoofBox(g, m, 1.613, -0.55, 0.57);
      for (const sign of [-1, 1]) {
        for (const z of [-1.05, -0.07]) box(g, m.trim, [0.075, 0.071, 0.13], [sign * 0.57, 1.60, z], 0.022);
      }
    }),
    sideSteps: buildOption("e VITARA sill steps", m, (g) => addSideSteps(g, m, 0.911, 0.256, -0.86, 0.85)),
    skidPlates: buildOption("e VITARA lower bumper guards", m, (g) => {
      for (const end of [-1, 1] as const) {
        panel(
          g,
          m.silver,
          car.face(end),
          [
            [-0.79, 0.094],
            [-0.617, 0.085],
            [-0.491, 0.126],
            [0.491, 0.126],
            [0.617, 0.085],
            [0.79, 0.094],
            [0.728, 0.018],
            [0.508, -0.018],
            [-0.508, -0.018],
            [-0.728, 0.018],
          ],
          [0, 0, end],
          0.039,
        );
        for (const u of [-0.33, -0.11, 0.11, 0.33]) {
          stroke(g, m.alloyDark, car.face(end), [[u - 0.025, 0.048], [u + 0.025, 0.081]], 0.006, 0.044);
        }
      }
    }),
    mudFlaps: buildOption("e VITARA moulded mud flaps", m, (g) => {
      for (const sign of [-1, 1]) {
        for (const z of [-1.36, 1.34]) {
          const flap = box(g, m.black, [0.216, 0.234, 0.033], [sign * 0.777, 0.219, z - 0.382], 0.023);
          flap.rotation.x = 0.13;
          for (const dx of [-0.059, 0.06]) {
            rod(g, m.steel, [sign * 0.777 + dx, 0.307, z - 0.405], [sign * 0.777 + dx, 0.307, z - 0.4], 0.006);
          }
        }
      }
    }),
  };
  const model = new THREE.Group();
  model.name = "e VITARA";
  model.add(batchParts(shell, "e VITARA unibody"), car.wheels("aero"), ...Object.values(options));
  return {
    model,
    configure(paint, accessories) {
      m.paint.color.set(paint.hex);
      m.roofPaint.color.set(paint.secondaryHex ?? paint.hex);
      for (const [id, group] of Object.entries(options)) group.visible = accessories.has(id);
    },
  };
}
