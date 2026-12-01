import * as THREE from "three";
import { baseMaterials, box, ring, rod, type Point } from "./primitives";
import { buildOption } from "./modelParts";
import { assembleSuv, createSuvBody, crossBars, polyline, roofPod, runningBoards } from "./suvBody";

// Taiwan VITARA S ALLGRIP. Match the facelift's thin upper grille, tall lower mouth,
// clamshell shutline, swept C-pillar and split tail lenses. Dimensions are in metres.
export function createVitara() {
  const m = baseMaterials(0x274b78, 0x18191b);
  // Unlit ruby lenses sit behind the red horizontal light guides.
  m.red.color.setHex(0x721a24);
  m.red.roughness = 0.24;
  const g = new THREE.Group();
  const roofY = 1.52,
    railY = roofY + 0.065;
  const { face, symmetricFace, frontAt, endPanel, sidePanel, badges } = createSuvBody(g, m, {
    name: "VITARA",
    length: 4.17,
    width: 1.775,
    wheelbase: 2.5,
    axleMid: -0.035,
    beltY: 1.022,
    hoodY: 0.93,
    roofY,
    screenFront: 0.9,
    roofFront: 0.29,
    roofRear: -1.55,
    screenRear: -1.9,
    frontSweep: 0.38,
    rearSweep: 0.26,
    archPower: 2.14,
  });
  // Both grilles follow the radiused nose, including their outer points underneath the lamps.
  face(1, m.glossBlack, [
    [-0.497, 0.916],
    [0.497, 0.916],
    [0.414, 0.81],
    [0.3, 0.792],
    [-0.3, 0.792],
    [-0.414, 0.81],
  ]);
  // Three lacquered louvres each side of the emblem, joined by a narrow lower bright edge.
  for (let row = 0; row < 3; row++) {
    const y = 0.838 + 0.026 * row,
      end = 0.411 + row * 0.017;
    for (const [a, b] of [
      [0.056, 0.169],
      [0.183, 0.295],
      [0.31, end],
    ]) {
      symmetricFace(
        1,
        m.trim,
        [
          [a, y],
          [b - 0.005, y],
          [b, y + 0.012],
          [a + 0.005, y + 0.012],
        ],
        0.015,
        0.003,
      );
      symmetricFace(
        1,
        m.alloyDark,
        [
          [a + 0.006, y + 0.009],
          [b - 0.001, y + 0.009],
          [b, y + 0.014],
          [a + 0.007, y + 0.014],
        ],
        0.018,
        0.002,
      );
    }
  }
  symmetricFace(
    1,
    m.chrome,
    [
      [0.047, 0.824],
      [0.423, 0.833],
      [0.423, 0.839],
      [0.048, 0.831],
    ],
    0.017,
    0.002,
  );
  face(
    1,
    m.glossBlack,
    [
      [-0.405, 0.817],
      [0.405, 0.817],
      [0.38, 0.76],
      [0.422, 0.719],
      [0.367, 0.69],
      [-0.367, 0.69],
      [-0.422, 0.719],
      [-0.38, 0.76],
    ],
    0.007,
    0.015,
  );
  face(
    1,
    m.glossBlack,
    [
      [-0.61, 0.334],
      [-0.59, 0.51],
      [-0.48, 0.7],
      [-0.36, 0.73],
      [0.36, 0.73],
      [0.48, 0.7],
      [0.59, 0.51],
      [0.61, 0.334],
      [0.48, 0.299],
      [-0.48, 0.299],
    ],
    0.01,
    0.052,
  );
  face(
    1,
    m.black,
    [
      [-0.5, 0.409],
      [-0.458, 0.564],
      [-0.365, 0.661],
      [0.365, 0.661],
      [0.458, 0.564],
      [0.5, 0.409],
      [0.4, 0.373],
      [-0.4, 0.373],
    ],
    0.014,
    0.033,
  );
  face(
    1,
    m.trim,
    [
      [-0.57, 0.371],
      [-0.54, 0.568],
      [-0.437, 0.734],
      [-0.356, 0.758],
      [0.356, 0.758],
      [0.437, 0.734],
      [0.54, 0.568],
      [0.57, 0.371],
      [0.556, 0.394],
      [0.514, 0.561],
      [0.423, 0.699],
      [0.352, 0.72],
      [-0.352, 0.72],
      [-0.423, 0.699],
      [-0.514, 0.561],
      [-0.556, 0.394],
    ],
    0.016,
    0.022,
  );
  for (let i = 0; i < 5; i++) {
    const y = 0.399 + 0.057 * i,
      w = 0.491 - 0.023 * i;
    face(
      1,
      m.trim,
      [
        [-w, y],
        [w, y],
        [w - 0.007, y + 0.015],
        [-w + 0.007, y + 0.015],
      ],
      0.018,
      0.003,
    );
  }
  symmetricFace(
    1,
    m.trim,
    [
      [0.659, 0.408],
      [0.718, 0.423],
      [0.781, 0.669],
      [0.719, 0.643],
    ],
    0.01,
    0.016,
  );
  symmetricFace(
    1,
    m.drl,
    [
      [0.68, 0.436],
      [0.705, 0.444],
      [0.753, 0.636],
      [0.727, 0.625],
    ],
    0.015,
    0.008,
  );
  for (let i = 0; i < 4; i++) {
    const x = 0.699 + 0.01 * i,
      y = 0.46 + 0.045 * i;
    symmetricFace(
      1,
      m.silver,
      [
        [x - 0.012, y],
        [x + 0.012, y + 0.007],
        [x + 0.014, y + 0.014],
        [x - 0.01, y + 0.009],
      ],
      0.019,
      0.001,
    );
  }
  const lamp: Point[] = [
    [0.383, 0.798],
    [0.437, 0.904],
    [0.81, 0.931],
    [0.845, 0.905],
    [0.845, 0.84],
    [0.804, 0.829],
    [0.706, 0.806],
    [0.52, 0.791],
  ];
  symmetricFace(1, m.glossBlack, lamp, 0.012, 0.012);
  for (let i = 0; i < 3; i++) {
    const x = 0.478 + 0.095 * i,
      y = 0.822 + i * 0.006;
    symmetricFace(
      1,
      m.alloy,
      [
        [x, y],
        [x + 0.059, y + 0.003],
        [x + 0.099, y + 0.063],
        [x + 0.04, y + 0.058],
      ],
      0.018,
      0.008,
    );
    symmetricFace(
      1,
      m.alloyDark,
      [
        [x + 0.015, y + 0.015],
        [x + 0.051, y + 0.014],
        [x + 0.082, y + 0.057],
        [x + 0.048, y + 0.053],
      ],
      0.021,
      0.005,
    );
    symmetricFace(
      1,
      m.silver,
      [
        [x + 0.034, y + 0.014],
        [x + 0.049, y + 0.013],
        [x + 0.071, y + 0.037],
        [x + 0.062, y + 0.048],
        [x + 0.048, y + 0.047],
      ],
      0.023,
      0.006,
    );
  }
  symmetricFace(
    1,
    m.drl,
    [
      [0.402, 0.807],
      [0.713, 0.823],
      [0.808, 0.85],
      [0.8, 0.837],
      [0.706, 0.812],
      [0.397, 0.799],
    ],
    0.025,
    0.003,
  );
  symmetricFace(1, m.clearLens, lamp, 0.031);
  for (const s of [-1, 1]) {
    sidePanel(
      s,
      m.glossBlack,
      [
        [2.085, 0.84],
        [1.99, 0.856],
        [1.81, 0.928],
        [1.867, 0.944],
        [2.085, 0.904],
      ],
      0.005,
    );
    sidePanel(
      s,
      m.clearLens,
      [
        [2.084, 0.851],
        [1.979, 0.869],
        [1.836, 0.927],
        [1.882, 0.932],
        [2.084, 0.898],
      ],
      0.008,
    );
    sidePanel(
      s,
      m.silver,
      [
        [2.08, 0.855],
        [1.994, 0.874],
        [1.866, 0.92],
        [1.992, 0.882],
        [2.08, 0.867],
      ],
      0.011,
    );
    sidePanel(
      s,
      m.red,
      [
        [-2.085, 0.891],
        [-1.917, 0.926],
        [-1.824, 0.999],
        [-1.862, 1.03],
        [-2.085, 1.034],
      ],
      0.006,
    );
    sidePanel(
      s,
      m.tailLed,
      [
        [-2.083, 1.018],
        [-1.894, 1.015],
        [-1.849, 0.998],
        [-1.877, 1.023],
        [-2.083, 1.03],
      ],
      0.012,
    );
  }
  // Vitara's side repeater/gill at the trailing end of the bonnet shutline.
  for (const s of [-1, 1]) {
    sidePanel(
      s,
      m.glossBlack,
      [
        [0.774, 0.972],
        [0.974, 0.966],
        [1.0, 0.993],
        [0.784, 1.011],
      ],
      0.008,
    );
    sidePanel(
      s,
      m.silver,
      [
        [0.789, 0.985],
        [0.958, 0.982],
        [0.973, 0.988],
        [0.797, 0.999],
      ],
      0.013,
    );
  }
  const tail: Point[] = [
    [0.349, 0.915],
    [0.459, 1.03],
    [0.77, 1.043],
    [0.845, 1.034],
    [0.845, 0.891],
    [0.689, 0.849],
    [0.628, 0.854],
  ];
  symmetricFace(-1, m.red, tail, 0.009, 0.024);
  symmetricFace(
    -1,
    m.tailLed,
    [
      [0.362, 0.921],
      [0.464, 1.021],
      [0.758, 1.03],
      [0.808, 1.015],
      [0.81, 0.996],
      [0.745, 1.006],
      [0.477, 0.999],
      [0.4, 0.921],
    ],
    0.017,
    0.007,
  );
  // Each triangular inner chamber tapers to the hatch centre. The two outer guides continue across the tailgate split.
  for (const [y, tip] of [
    [0.947, 0.419],
    [0.977, 0.424],
  ]) {
    symmetricFace(
      -1,
      m.tailLed,
      [
        [tip, y - 0.012],
        [0.651, y + 0.003],
        [0.65, y + 0.011],
        [tip + 0.015, y - 0.005],
      ],
      0.021,
      0.003,
    );
    symmetricFace(
      -1,
      m.tailLed,
      [
        [0.676, y + 0.003],
        [0.805, y + 0.014],
        [0.809, y + 0.02],
        [0.675, y + 0.011],
      ],
      0.021,
      0.003,
    );
  }
  symmetricFace(
    -1,
    m.trim,
    [
      [0.657, 0.862],
      [0.67, 0.865],
      [0.67, 1.031],
      [0.657, 1.031],
    ],
    0.024,
    0.002,
  );
  symmetricFace(
    -1,
    m.red,
    [
      [0.688, 0.874],
      [0.773, 0.898],
      [0.779, 0.921],
      [0.688, 0.916],
    ],
    0.018,
    0.005,
  );
  face(
    -1,
    m.trim,
    [
      [-0.83, 0.395],
      [-0.69, 0.475],
      [-0.51, 0.47],
      [-0.44, 0.406],
      [0.44, 0.406],
      [0.51, 0.47],
      [0.69, 0.475],
      [0.83, 0.395],
      [0.74, 0.306],
      [-0.74, 0.306],
    ],
    0.008,
    0.025,
  );
  symmetricFace(
    -1,
    m.tailLed,
    [
      [0.636, 0.444],
      [0.736, 0.452],
      [0.713, 0.425],
      [0.622, 0.419],
    ],
    0.017,
  );
  // Hatch sweep and recessed release trim above the license plate.
  for (const s of [-1, 1])
    polyline(
      g,
      m.trim,
      [
        [0.658, 0.857],
        [0.618, 0.76],
        [0.596, 0.62],
        [0.565, 0.51],
        [0.5, 0.493],
        [0, 0.493],
      ].map(([x, y]) => frontAt(-1, s * x, y, 0.002)),
      0.0035,
    );
  face(
    -1,
    m.glossBlack,
    [
      [-0.22, 0.746],
      [0.22, 0.746],
      [0.192, 0.725],
      [-0.192, 0.725],
    ],
    0.007,
  );
  badges(0.518, 0.655, 0.867, 0.91);

  const options = {
    roofBox: buildOption("VITARA roof pod", m, (p, mat) => {
      crossBars(p, mat, railY);
      roofPod(p, mat, railY);
    }),
    roofBasket: buildOption("VITARA open roof basket", m, (p, mat) => {
      crossBars(p, mat, railY);
      const deck = railY + 0.096;
      for (const s of [-1, 1]) {
        polyline(
          p,
          mat.trim,
          [
            [s * 0.44, deck, -1.27],
            [s * 0.515, deck, -1.2],
            [s * 0.515, deck, -0.045],
            [s * 0.44, deck, 0.058],
          ],
          0.017,
        );
        polyline(
          p,
          mat.trim,
          [
            [s * 0.44, deck + 0.085, -1.26],
            [s * 0.503, deck + 0.085, -1.19],
            [s * 0.503, deck + 0.109, -0.1],
            [s * 0.435, deck + 0.078, 0.0],
          ],
          0.015,
        );
        for (const z of [-1.18, -0.74, -0.2])
          rod(p, mat.black, [s * 0.51, deck, z], [s * 0.5, deck + 0.09, z], 0.01);
      }
      for (const z of [-1.26, 0.015])
        rod(p, mat.trim, [-0.45, deck + 0.085, z], [0.45, deck + 0.085, z], 0.015);
      for (let i = 0; i < 8; i++) box(p, mat.trim, [0.99, 0.023, 0.034], [0, deck, -1.21 + i * 0.17], 0.009);
      const shield = box(p, mat.glossBlack, [0.86, 0.084, 0.026], [0, deck + 0.064, 0.037], 0.01);
      shield.rotation.x = -0.35;
    }),
    sideSteps: buildOption("VITARA side steps", m, (p, mat) => runningBoards(p, mat, -0.86, 0.81)),
    skidPlates: buildOption("VITARA lower guards", m, (p, mat) => {
      for (const end of [1, -1] as const) {
        const w = end === 1 ? 0.52 : 0.57;
        endPanel(
          p,
          end,
          mat.silver,
          [
            [-w, 0.327],
            [-w + 0.053, 0.365],
            [-0.31, 0.362],
            [-0.27, 0.345],
            [0.27, 0.345],
            [0.31, 0.362],
            [w - 0.053, 0.365],
            [w, 0.327],
            [w - 0.084, 0.286],
            [-w + 0.084, 0.286],
          ],
          0.023,
          0.016,
        );
        for (const x of [-0.26, -0.13, 0, 0.13, 0.26]) {
          endPanel(
            p,
            end,
            mat.alloyDark,
            [
              [x - 0.016, 0.305],
              [x + 0.012, 0.305],
              [x + 0.023, 0.328],
              [x - 0.007, 0.328],
            ],
            0.028,
            0.004,
          );
        }
      }
    }),
    bikeRack: buildOption("VITARA hitch-mounted cycle carrier", m, (p, mat) => {
      // A tray-style folding carrier, with a receiver tongue, wheel channels and padded frame arms.
      box(p, mat.black, [0.077, 0.076, 0.37], [0, 0.273, -2.13], 0.009);
      rod(p, mat.trim, [0, 0.274, -2.29], [0, 0.436, -2.35], 0.038);
      for (const z of [-2.3, -2.5]) {
        box(p, mat.silver, [1.37, 0.044, 0.106], [0, 0.452, z], 0.015);
        for (const x of [-0.52, 0.52]) {
          const cradle = box(p, mat.trim, [0.22, 0.057, 0.126], [x, 0.484, z], 0.019);
          cradle.rotation.z = Math.sign(x) * 0.11;
          rod(p, mat.black, [x - 0.057, 0.51, z - 0.051], [x + 0.057, 0.51, z + 0.051], 0.01);
        }
      }
      for (const x of [-0.25, 0.25]) {
        box(p, mat.trim, [0.043, 0.052, 0.3], [x, 0.42, -2.39], 0.013);
        rod(p, mat.silver, [x, 0.47, -2.29], [x, 0.89, -2.25], 0.016);
      }
      rod(p, mat.silver, [-0.25, 0.89, -2.25], [0.25, 0.89, -2.25], 0.016);
      for (const x of [-0.17, 0.11]) {
        rod(p, mat.black, [x, 0.82, -2.26], [x, 0.8, -2.43], 0.015);
        ring(p, mat.trim, 0.026, 0.008, [x, 0.81, -2.445]);
      }
      for (const x of [-0.54, 0.54]) {
        box(p, mat.black, [0.18, 0.08, 0.043], [x, 0.419, -2.56], 0.014);
        box(p, mat.tailLed, [0.131, 0.045, 0.013], [x, 0.424, -2.587], 0.009);
      }
    }),
  };
  return assembleSuv("VITARA", g, m, options);
}
