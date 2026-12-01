import * as THREE from "three";
import { baseMaterials, box, type Point } from "./primitives";
import { buildOption } from "./modelParts";
import { assembleSuv, createSuvBody, crossBars, polyline, roofPod, runningBoards } from "./suvBody";

// Taiwan SX4 S-CROSS 2WD: the high-set grille and rectangular arch moldings are both
// wider than Vitara's. The painted D-pillar and black lamp bridge continue around the hatch.
export function createSCross() {
  const m = baseMaterials(0x255889),
    g = new THREE.Group();
  const roofY = 1.503,
    railY = roofY + 0.065;
  const { face, symmetricFace, frontAt, sidePanel, badges } = createSuvBody(g, m, {
    name: "S-CROSS",
    length: 4.305,
    width: 1.785,
    wheelbase: 2.6,
    axleMid: -0.04,
    beltY: 1.034,
    hoodY: 0.96,
    roofY,
    screenFront: 1.0,
    roofFront: 0.34,
    roofRear: -1.57,
    screenRear: -1.985,
    frontSweep: 0.417,
    rearSweep: 0.293,
    archPower: 3.15,
  });
  const grille: Point[] = [
    [-0.523, 0.891],
    [-0.464, 0.945],
    [0.464, 0.945],
    [0.523, 0.891],
    [0.49, 0.68],
    [0.412, 0.576],
    [-0.412, 0.576],
    [-0.49, 0.68],
  ];
  face(1, m.alloyDark, grille, 0.008, 0.031);
  face(
    1,
    m.glossBlack,
    grille.map(([x, y]) => [x * 0.975, 0.76 + (y - 0.76) * 0.93]),
    0.012,
    0.027,
  );
  // Raised trapezoid openings alternate by row; the short upper facets catch the studio light.
  for (let r = 0; r < 4; r++) {
    const y = 0.611 + r * 0.08,
      extent = 0.391 + (r === 0 ? 0 : 0.04);
    for (let c = -5; c <= 5; c++) {
      const x = 0.1 * (c + (r % 2) * 0.5);
      if (Math.abs(x) + 0.044 > extent) continue;
      face(
        1,
        m.trim,
        [
          [x - 0.049, y + 0.046],
          [x + 0.047, y + 0.046],
          [x + 0.023, y + 0.011],
          [x - 0.009, y + 0.006],
        ],
        0.017,
        0.004,
      );
      face(
        1,
        m.alloyDark,
        [
          [x - 0.048, y + 0.045],
          [x + 0.043, y + 0.045],
          [x + 0.036, y + 0.038],
          [x - 0.037, y + 0.038],
        ],
        0.02,
        0.002,
      );
    }
  }
  symmetricFace(
    1,
    m.chrome,
    [
      [0.03, 0.867],
      [0.291, 0.877],
      [0.483, 0.889],
      [0.506, 0.877],
      [0.465, 0.859],
      [0.302, 0.853],
      [0.036, 0.844],
    ],
    0.023,
    0.006,
  );
  face(
    1,
    m.black,
    [
      [-0.6, 0.342],
      [-0.469, 0.498],
      [-0.385, 0.55],
      [0.385, 0.55],
      [0.469, 0.498],
      [0.6, 0.342],
      [0.546, 0.303],
      [-0.546, 0.303],
    ],
    0.01,
    0.03,
  );
  for (let i = 0; i < 3; i++) {
    const w = 0.504 - 0.045 * i,
      y = 0.351 + i * 0.055;
    face(
      1,
      m.trim,
      [
        [-w, y],
        [w, y],
        [w - 0.011, y + 0.014],
        [-w + 0.011, y + 0.014],
      ],
      0.017,
      0.002,
    );
  }
  face(
    1,
    m.silver,
    [
      [-0.656, 0.328],
      [-0.555, 0.356],
      [-0.365, 0.343],
      [0.365, 0.343],
      [0.555, 0.356],
      [0.656, 0.328],
      [0.565, 0.297],
      [-0.565, 0.297],
    ],
    0.019,
    0.011,
  );
  const lamp: Point[] = [
    [0.501, 0.886],
    [0.474, 0.939],
    [0.738, 0.975],
    [0.845, 0.959],
    [0.845, 0.853],
    [0.806, 0.844],
    [0.538, 0.827],
  ];
  symmetricFace(1, m.glossBlack, lamp, 0.012);
  for (let i = 0; i < 3; i++) {
    const x = 0.523 + i * 0.087,
      y = 0.84 + i * 0.011;
    // Separate faceted upper running lights and lower reflector cells.
    symmetricFace(
      1,
      m.drl,
      [
        [x + 0.018, y + 0.065],
        [x + 0.045, y + 0.093],
        [x + 0.082, y + 0.093],
        [x + 0.061, y + 0.066],
      ],
      0.02,
      0.004,
    );
    symmetricFace(
      1,
      m.alloy,
      [
        [x, y],
        [x + 0.054, y + 0.003],
        [x + 0.084, y + 0.055],
        [x + 0.024, y + 0.052],
      ],
      0.018,
      0.004,
    );
    symmetricFace(
      1,
      m.silver,
      [
        [x + 0.006, y + 0.009],
        [x + 0.039, y + 0.011],
        [x + 0.063, y + 0.049],
        [x + 0.032, y + 0.048],
      ],
      0.021,
      0.004,
    );
  }
  symmetricFace(
    1,
    m.chrome,
    [
      [0.5, 0.896],
      [0.771, 0.932],
      [0.817, 0.947],
      [0.8, 0.931],
      [0.765, 0.92],
      [0.502, 0.884],
    ],
    0.024,
    0.003,
  );
  symmetricFace(1, m.clearLens, lamp, 0.029);
  symmetricFace(
    1,
    m.trim,
    [
      [0.57, 0.576],
      [0.622, 0.648],
      [0.776, 0.663],
      [0.821, 0.629],
      [0.798, 0.405],
      [0.692, 0.388],
      [0.614, 0.465],
    ],
    0.009,
    0.03,
  );
  symmetricFace(
    1,
    m.glossBlack,
    [
      [0.611, 0.581],
      [0.664, 0.62],
      [0.772, 0.622],
      [0.782, 0.581],
      [0.746, 0.461],
      [0.68, 0.456],
    ],
    0.013,
    0.02,
  );
  symmetricFace(
    1,
    m.drl,
    [
      [0.64, 0.59],
      [0.766, 0.604],
      [0.762, 0.584],
      [0.647, 0.574],
    ],
    0.019,
    0.006,
  );
  for (const s of [-1, 1]) {
    const fog = new THREE.Group();
    fog.position.set(...frontAt(1, s * 0.715, 0.513, 0.016));
    fog.rotation.y = s * 0.74;
    g.add(fog);
    const disc = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), m.silver);
    disc.scale.set(0.035, 0.024, 0.008);
    fog.add(disc);
  }

  face(
    -1,
    m.glossBlack,
    [
      [-0.776, 1.04],
      [0.776, 1.04],
      [0.707, 0.961],
      [0.476, 0.921],
      [-0.476, 0.921],
      [-0.707, 0.961],
    ],
    0.008,
    0.018,
  );
  for (const s of [-1, 1]) {
    sidePanel(
      s,
      m.glossBlack,
      [
        [2.15, 0.853],
        [2.015, 0.866],
        [1.87, 0.928],
        [1.864, 0.961],
        [1.945, 0.971],
        [2.15, 0.959],
      ],
      0.005,
    );
    sidePanel(
      s,
      m.clearLens,
      [
        [2.147, 0.866],
        [2.02, 0.878],
        [1.875, 0.938],
        [1.884, 0.953],
        [2.147, 0.945],
      ],
      0.009,
    );
    sidePanel(
      s,
      m.glossBlack,
      [
        [-2.15, 0.843],
        [-2.006, 0.872],
        [-1.879, 0.947],
        [-1.873, 1.022],
        [-2.15, 1.035],
      ],
      0.006,
    );
    sidePanel(
      s,
      m.red,
      [
        [-2.148, 0.946],
        [-1.989, 0.962],
        [-1.908, 0.989],
        [-1.903, 1.017],
        [-2.148, 1.014],
      ],
      0.009,
    );
  }
  const tail: Point[] = [
    [0.27, 1.029],
    [0.802, 1.04],
    [0.851, 1.013],
    [0.841, 0.834],
    [0.709, 0.817],
    [0.654, 0.883],
    [0.611, 0.917],
    [0.287, 0.927],
  ];
  symmetricFace(-1, m.glossBlack, tail, 0.015, 0.016);
  for (let i = 0; i < 3; i++) {
    const x = 0.34 + 0.148 * i;
    symmetricFace(
      -1,
      m.tailLed,
      [
        [x, 0.948],
        [x + 0.092, 0.949],
        [x + 0.131, 1.005],
        [x + 0.037, 1.003],
      ],
      0.021,
      0.007,
    );
    symmetricFace(
      -1,
      m.red,
      [
        [x + 0.01, 0.954],
        [x + 0.084, 0.955],
        [x + 0.091, 0.966],
        [x + 0.016, 0.965],
      ],
      0.025,
      0.002,
    );
  }
  symmetricFace(
    -1,
    m.clearLens,
    [
      [0.717, 0.841],
      [0.813, 0.855],
      [0.819, 0.905],
      [0.721, 0.905],
    ],
    0.024,
    0.006,
  );
  symmetricFace(
    -1,
    m.chrome,
    [
      [0.297, 1.027],
      [0.779, 1.036],
      [0.8, 1.03],
      [0.772, 1.022],
      [0.295, 1.019],
    ],
    0.022,
    0.002,
  );
  face(
    -1,
    m.trim,
    [
      [-0.826, 0.427],
      [-0.67, 0.484],
      [-0.49, 0.483],
      [-0.405, 0.44],
      [0.405, 0.44],
      [0.49, 0.483],
      [0.67, 0.484],
      [0.826, 0.427],
      [0.75, 0.31],
      [-0.75, 0.31],
    ],
    0.008,
    0.028,
  );
  face(
    -1,
    m.silver,
    [
      [-0.604, 0.36],
      [-0.527, 0.394],
      [-0.385, 0.374],
      [0.385, 0.374],
      [0.527, 0.394],
      [0.604, 0.36],
      [0.543, 0.314],
      [-0.543, 0.314],
    ],
    0.018,
  );
  // Taiwan's rear fog lens sits in the centre of the silver valance; the bumper corners carry the reflectors.
  face(
    -1,
    m.trim,
    [
      [-0.137, 0.373],
      [0.137, 0.373],
      [0.109, 0.324],
      [-0.109, 0.324],
    ],
    0.024,
    0.008,
  );
  face(
    -1,
    m.red,
    [
      [-0.122, 0.365],
      [0.122, 0.365],
      [0.101, 0.333],
      [-0.101, 0.333],
    ],
    0.027,
    0.006,
  );
  symmetricFace(
    -1,
    m.tailLed,
    [
      [0.618, 0.463],
      [0.772, 0.449],
      [0.753, 0.429],
      [0.613, 0.44],
    ],
    0.016,
    0.006,
  );
  for (const s of [-1, 1])
    polyline(
      g,
      m.trim,
      [
        [0.663, 0.923],
        [0.673, 0.832],
        [0.644, 0.711],
        [0.605, 0.556],
        [0.517, 0.515],
        [0, 0.515],
      ].map(([x, y]) => frontAt(-1, s * x, y, 0.003)),
      0.004,
    );
  face(
    -1,
    m.glossBlack,
    [
      [-0.205, 0.788],
      [0.205, 0.788],
      [0.171, 0.766],
      [-0.171, 0.766],
    ],
    0.008,
  );
  badges(0.562, 0.668, 0.868, 0.964);

  const options = {
    roofBox: buildOption("S-CROSS roof pod", m, (p, mat) => roofPod(p, mat, railY)),
    crossBars: buildOption("S-CROSS crossbars and rail clamps", m, (p, mat) => crossBars(p, mat, railY)),
    sideSteps: buildOption("S-CROSS running boards", m, (p, mat) => runningBoards(p, mat, -0.9, 0.83)),
    bumperGuard: buildOption("S-CROSS hatch sill protector", m, (p, mat) => {
      // Brushed scuff trim wraps the lip below the tailgate and stays clear of the reflectors.
      for (let i = 0; i < 16; i++) {
        const x = -0.546 + i * 0.0725;
        const start = frontAt(-1, x, 0.495, 0.01),
          end = frontAt(-1, x + 0.0735, 0.495, 0.01);
        const bg = box(
          p,
          mat.silver,
          [Math.hypot(end[0] - start[0], end[2] - start[2]) + 0.002, 0.022, 0.043],
          [(start[0] + end[0]) / 2, 0.495, (start[2] + end[2]) / 2],
          0.003,
        );
        bg.rotation.y = -Math.atan2(end[2] - start[2], end[0] - start[0]);
        box(p, mat.trim, [0.006, 0.004, 0.032], [start[0] + 0.032, 0.508, start[2]], 0.001);
      }
    }),
    visors: buildOption("S-CROSS molded rain deflectors", m, (p, mat) => {
      // Keep the left/right pairs separate at the B-pillars, following the sloped front window surround.
      for (const s of [-1, 1]) {
        const forward: [[number, number, number], [number, number, number]][] = [
          [
            [s * 0.803, 1.104, 0.86],
            [s * 0.69, 1.434, 0.4],
          ],
          [
            [s * 0.69, 1.434, 0.4],
            [s * 0.677, 1.468, 0.292],
          ],
          [
            [s * 0.677, 1.468, 0.292],
            [s * 0.671, 1.481, -0.13],
          ],
          [
            [s * 0.671, 1.481, -0.158],
            [s * 0.667, 1.479, -0.77],
          ],
          [
            [s * 0.667, 1.479, -0.77],
            [s * 0.667, 1.464, -1.12],
          ],
        ];
        for (const [a, b] of forward) {
          const start = new THREE.Vector3(...a),
            end = new THREE.Vector3(...b),
            direction = end.clone().sub(start);
          const blade = box(
            p,
            mat.smokedGlass,
            [0.033, 0.041, direction.length() + 0.006],
            start.clone().lerp(end, 0.5).toArray() as [number, number, number],
            0.012,
          );
          blade.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction.normalize());
        }
      }
    }),
  };
  return assembleSuv(
    "S-CROSS",
    g,
    m,
    options,
    (id, chosen) => chosen.has(id) || (id === "crossBars" && chosen.has("roofBox")),
  );
}
