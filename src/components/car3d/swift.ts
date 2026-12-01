import * as THREE from "three";
import {
  addPlates,
  addSuzukiBadge,
  baseMaterials,
  batchParts,
  box,
  loftShell,
  part,
  type Point,
  type Position,
  rod,
} from "./primitives";
import { addSideMirrors, buildOption, type CarModelHandle } from "./modelParts";
import { bodywork, panel, stroke } from "./unibody";

export function createSwift(): CarModelHandle {
  const m = baseMaterials(0xe66421);
  const shell = new THREE.Group();
  m.clearLens.opacity = 0.10;
  m.clearLens.roughness = 0.21;
  const lampBack = m.black.clone();
  lampBack.name = "Swift headlamp housing";
  lampBack.color.setHex(0x222831);
  lampBack.roughness = 0.42;
  m.paint.roughness = 0.35;
  m.roofPaint.roughness = 0.35;
  m.glass.color.setHex(0x303639);
  m.glass.opacity = 0.91;
  m.glass.roughness = 0.15;
  m.alloy.roughness = 0.32;
  const handlePocket = m.paint.clone();
  handlePocket.name = "Swift handle well";
  const car = bodywork(shell, m, {
    // Match the Taiwan showroom's side elevation to the 2,450 mm wheelbase.
    belt: [
      [-1.93, 0.756, 0.942],
      [-1.75, 0.798, 1.011],
      [-1.35, 0.827, 1.03],
      [-0.76, 0.831, 1.013],
      [0.06, 0.828, 0.991],
      [0.82, 0.824, 0.977],
      [1.12, 0.824, 0.967],
      [1.38, 0.830, 0.905],
      [1.68, 0.820, 0.866],
      [1.93, 0.768, 0.830],
    ],
    floor: 0.205,
    axles: [-1.26, 1.19],
    // 185/55R16: 16 × 25.4 / 2 + 185 × 0.55 = 304.95 mm.
    tire: 0.30495,
    tireWidth: 0.185,
    rim: 0.2032,
    track: 1.480,
    rearTrack: 1.485,
    opening: 0.344,
    angular: false,
    endSweep: [0.237, 0.30],
    cabin: [[-1.70, -1.353, 0.588, 1.352], [-1.23, -1.02, 0.647, 1.419], [-0.44, -0.38, 0.677, 1.443], [0.28, 0.17, 0.656, 1.435], [
      1.044,
      0.413,
      0.598,
      1.393,
    ]],
  });
  const front = car.face(1), rear = car.face(-1);
  const grille: Point[] = [
    [-0.60, 0.684],
    [-0.50, 0.747],
    [-0.28, 0.77],
    [0.28, 0.77],
    [0.50, 0.747],
    [0.60, 0.684],
    [0.611, 0.51],
    [0.578, 0.427],
    [0.435, 0.286],
    [0.29, 0.251],
    [-0.29, 0.251],
    [-0.435, 0.286],
    [-0.578, 0.427],
    [-0.611, 0.51],
  ];
  panel(shell, m.glossBlack, front, grille, [0, 0, 1], 0.007, 0.071, 0.035);
  const grilleSlats = m.trim.clone();
  grilleSlats.name = "Swift grille cell";
  grilleSlats.color.setHex(0x151719);
  for (let row = 0; row < 4; row++) {
    const v = .344 + row * .108;
    for (let column = -5; column <= 5; column++) {
      const u = (column + (row % 2) * .5) * .124;
      if (Math.abs(u) > [.405, .498, .552, .529][row]) continue;
      // Flat, staggered cells with a kick at each end, as on the moulded insert.
      panel(
        shell,
        grilleSlats,
        front,
        [
          [u - .067, v + .017],
          [u - .042, v + .044],
          [u + .031, v + .044],
          [u + .064, v + .007],
          [u + .047, v + .011],
          [u + .024, v + .028],
          [u - .035, v + .028],
          [u - .054, v + .005],
        ],
        [0, 0, 1],
        .014,
        .004,
        .04,
      );
      stroke(shell, grilleSlats, front, [[u + .052, v + .01], [u + .063, v - .025], [u + .04, v - .055]], .004, .012);
    }
  }
  panel(
    shell,
    m.black,
    front,
    [[-.195, .739], [.195, .739], [.157, .633], [.113, .615], [-.116, .615], [-.16, .633]],
    [0, 0, 1],
    .018,
    .018,
    .035,
  );
  // The dark lower valance has a rolled lip below a separate inset air slot.
  const valance = (u: number, v: number, d: number) => front(u, v, d + .018 + .024 * Math.exp(-Math.pow((v - .045) / .033, 2)));
  panel(
    shell,
    m.trim,
    valance,
    [
      [-.89, .010],
      [-.797, .112],
      [-.622, .195],
      [-.458, .232],
      [.458, .232],
      [.622, .195],
      [.797, .112],
      [.89, .010],
      [.710, -.008],
      [-.710, -.008],
    ],
    [0, 0, 1],
    .003,
    .032,
    .030,
  );
  panel(
    shell,
    m.black,
    valance,
    [[-.679, .151], [-.522, .196], [.522, .196], [.679, .151], [.548, .072], [.458, .060], [-.458, .060], [-.548, .072]],
    [0, 0, 1],
    .005,
    .023,
    .032,
  );
  stroke(
    shell,
    m.glossBlack,
    valance,
    [[-.745, .052], [-.605, .03], [-.461, .026], [.461, .026], [.605, .03], [.745, .052]],
    .007,
    .008,
  );
  // The clamshell bonnet has one shutline wrapped around the dipped nose.
  stroke(
    shell,
    m.trim,
    car.deck,
    [[-0.948, 1.61], [-0.925, 1.79], [-0.811, 1.886], [-0.57, 1.92], [0, 1.929], [0.57, 1.92], [0.811, 1.886], [0.925, 1.79], [
      0.948,
      1.61,
    ]],
    0.0031,
    0.002,
  );
  addSuzukiBadge(shell, m.chrome, front(0, 0.866, 0.012), 0.086);
  for (const sign of [-1, 1] as const) {
    const mirror = (pts: Point[]): Point[] => pts.map(([u, v]) => [sign * u, v]);
    const flank = car.side(sign), optics = car.headlamp(sign), sideGlass = car.cabinSide(sign);
    const outward: Position = [sign, 0, 1];
    const head: Point[] = [
      [.654, .603],
      [.70, .718],
      [.801, .95],
      [.875, 1.006],
      [1.045, 1.005],
      [1.190, .991],
      [1.246, .983],
      [1.156, .927],
      [1.053, .825],
      [.975, .661],
      [.902, .582],
      [.720, .556],
    ];
    panel(shell, lampBack, optics, head, outward, .006, .028, .021);
    panel(
      shell,
      m.alloyDark,
      optics,
      [[.728, .647], [.788, .845], [.887, .942], [1.058, .975], [1.016, .862], [.932, .69], [.847, .638]],
      outward,
      .009,
      .036,
      .023,
    );
    const optic = (centerU: number, centerV: number, rx: number, ry: number): Point[] =>
      Array.from({ length: 24 }, (_, i) => [centerU + rx * Math.cos(i * Math.PI / 12), centerV + ry * Math.sin(i * Math.PI / 12)]);
    panel(shell, m.alloyDark, optics, optic(.867, .799, .062, .065), outward, .011, .002, .015);
    panel(shell, lampBack, optics, optic(.869, .797, .051, .054), outward, .013, .002, .015);
    panel(
      shell,
      m.silver,
      optics,
      [[.856, .794], [.848, .814], [.862, .832], [.883, .824], [.888, .808], [.878, .789]],
      outward,
      .015,
      .008,
      .016,
    );
    panel(
      shell,
      m.drl,
      optics,
      [
        [.693, .630],
        [.869, .625],
        [.922, .654],
        [.972, .77],
        [1.023, .894],
        [1.10, .961],
        [1.108, .964],
        [1.052, .877],
        [.995, .746],
        [.946, .628],
        [.907, .605],
        [.716, .595],
      ],
      outward,
      .014,
      .009,
      .02,
    );
    panel(shell, m.clearLens, optics, head, outward, .018, .028, .022);
    stroke(
      shell,
      m.trim,
      car.deck,
      [[sign * .942, 1.61], [sign * .925, 1.47], [sign * .906, 1.29], [sign * .903, 1.07]],
      .0028,
      .002,
    );
    // The hatch, lamp and rear wing meet on a single wraparound lens.
    const tail = (u: number, v: number, d: number): Position => {
      if (u <= 1) {
        const p = rear(sign * u, v, 0);
        const a = THREE.MathUtils.smoothstep(u, .56, 1) * Math.PI / 2;
        return [p[0] + sign * d * Math.sin(a), p[1], p[2] - d * Math.cos(a)];
      }
      return flank(-1.93 + (u - 1) * 1.31, .205 + .737 * v, d);
    };
    const tailOut: Position = [sign, 0, -1];
    const housing: Point[] = [[.564, .651], [.668, .91], [.735, .959], [.966, .97], [1.145, .982], [1.185, .943], [1.077, .771], [
      .989,
      .625,
    ], [.725, .588]];
    panel(shell, m.glossBlack, tail, housing, tailOut, .008, .027, .022);
    panel(
      shell,
      m.chrome,
      tail,
      [[.622, .681], [.698, .896], [.750, .92], [.962, .931], [1.103, .948], [1.062, .863], [.973, .694], [.736, .650]],
      tailOut,
      .012,
      .02,
      .023,
    );
    panel(shell, lampBack, tail, [[.691, .736], [.754, .856], [.968, .88], [1.056, .896], [.982, .754]], tailOut, .014, .014, .025);
    panel(
      shell,
      m.tailLed,
      tail,
      [[.650, .692], [.708, .751], [.93, .768], [1.048, .813], [1.013, .746], [.958, .713], [.759, .680]],
      tailOut,
      .018,
      .008,
      .023,
    );
    panel(
      shell,
      m.red,
      tail,
      [[.706, .886], [.75, .928], [.971, .947], [1.139, .965], [1.108, .934], [.972, .91], [.804, .889]],
      tailOut,
      .017,
      .008,
      .025,
    );
    for (const u of [.777, .822, .867, .912]) {
      panel(shell, m.alloy, tail, [[u, .799], [u + .017, .836], [u + .038, .843], [u + .036, .811]], tailOut, .017, .006, .023);
    }
    panel(shell, m.clearLens, tail, housing, tailOut, .022, .027, .022);
    panel(
      shell,
      m.glossBlack,
      sideGlass,
      [[0, 0], [.125, .014], [.177, .135], [.164, .590], [.143, .84], [.092, .98], [0, 1]],
      [sign, 0, 0],
      .006,
      .012,
    );
    panel(shell, m.glossBlack, sideGlass, [[.532, 0], [.574, 0], [.529, 1], [.484, 1]], [sign, 0, 0], .008, .008);
    // Rounded cant rail grows into a broad rear pillar and shades the glass.
    panel(
      shell,
      m.roofPaint,
      sideGlass,
      [[0, .70], [.105, .775], [.20, .842], [.35, .886], [.80, .897], [.907, .852], [.99, .758], [1, 1], [0, 1]],
      [sign, 0, 0],
      .010,
      .022,
      .023,
    );
    // Separate the fixed rear quarter from the sliding rear-door glass.
    panel(shell, m.black, sideGlass, [[.221, .027], [.233, .027], [.244, .850], [.231, .854]], [sign, 0, 0], .011, .003, .026);
    for (
      const pts of [
        [[-.264, 1.002], [-.262, .846], [-.250, .612], [-.244, .391], [-.249, .267]],
        [[-1.428, 1.025], [-1.406, .934], [-1.364, .832], [-1.222, .743], [-1.059, .624], [-.926, .394], [-.829, .283]],
        [[.840, .981], [.816, .803], [.794, .631], [.763, .411], [.687, .267], [-.249, .267], [-.700, .267], [-.829, .283]],
      ]
    ) stroke(shell, m.trim, flank, pts as Point[], .0033, .003);
    for (const [z, y] of [[-.119, .893], [-1.097, .925]]) {
      const pocket: Point[] = Array.from(
        { length: 22 },
        (_, i) => [z + .100 * Math.cos(i * Math.PI / 11), y + .032 * Math.sin(i * Math.PI / 11)],
      );
      panel(shell, handlePocket, flank, pocket, [sign, 0, 0], .004, .007, .035);
      stroke(
        shell,
        m.paint,
        flank,
        [[z - .099, y + .006], [z - .082, y + .015], [z + .060, y + .018], [z + .092, y + .011]],
        .013,
        .017,
      );
      stroke(shell, m.chrome, flank, [[z - .068, y + .014], [z - .051, y + .014]], .003, .032);
    }
  }
  const left = car.side(1);
  const filler: Point[] = Array.from(
    { length: 37 },
    (_, i) => [-1.486 + .100 * Math.cos(i * Math.PI / 18), .819 + .100 * Math.sin(i * Math.PI / 18)],
  );
  stroke(shell, m.trim, left, filler, .003, .0025);
  // The rear window has a black surround below the stock spoiler. The body
  // colour is visible around the hatch badge, lamps and the plate recess.
  const backGlass = car.screen(-1);
  for (const sign of [-1, 1]) {
    panel(
      shell,
      m.glossBlack,
      backGlass,
      [[sign, 0], [sign * .771, 0], [sign * .823, .105], [sign * .885, .825], [sign * .794, 1], [sign, 1]],
      [0, 0, -1],
      .009,
      .02,
    );
  }
  for (const y of [.23, .32, .41, .50, .59, .68, .77]) {
    stroke(shell, m.alloyDark, backGlass, [[-.782, y], [0, y + .012], [.782, y]], .0012, .002);
  }
  stroke(
    shell,
    m.trim,
    rear,
    [
      [-.696, .905],
      [-.631, .728],
      [-.543, .543],
      [-.451, .480],
      [-.28, .459],
      [.28, .459],
      [.451, .480],
      [.543, .543],
      [.631, .728],
      [.696, .905],
    ],
    .004,
    .004,
  );
  addSuzukiBadge(shell, m.chrome, rear(0, .771, .009), .075, true);
  panel(
    shell,
    m.black,
    rear,
    [[-.414, .195], [-.374, .303], [-.30, .323], [.30, .323], [.374, .303], [.414, .195], [.350, .164], [-.350, .164]],
    [0, 0, -1],
    .006,
    .04,
  );
  panel(
    shell,
    m.black,
    rear,
    [[-.947, .016], [-.836, .052], [-.544, .083], [-.217, .087], [.217, .087], [.544, .083], [.836, .052], [.947, .016]],
    [0, 0, -1],
    .006,
    .027,
  );
  panel(
    shell,
    m.red,
    rear,
    [[-.144, .08], [-.127, .145], [.127, .145], [.144, .08], [.11, .05], [-.11, .05]],
    [0, 0, -1],
    .013,
    .02,
  );
  for (const sign of [-1, 1]) stroke(shell, m.tailLed, rear, [[sign * .733, .229], [sign * .901, .226]], .010, .010);
  // Stock spoiler has a solid rolled tail and encloses the third stop lamp.
  const lipSections = [[-1.587, .548, 1.347, 1.373], [-1.541, .607, 1.337, 1.388], [-1.422, .626, 1.341, 1.402], [
    -1.291,
    .601,
    1.342,
    1.386,
  ]];
  part(
    shell,
    loftShell(
      lipSections.map(([z, w, lo, hi]) => ({
        z,
        profile: [[0, lo], [w * .84, lo - .011], [w, lo - .013], [w, hi - .017], [w * .73, hi - .001], [0, hi + .007]],
      })),
    ),
    m.roofPaint,
  );
  box(shell, m.glossBlack, [1.077, .029, .041], [0, 1.346, -1.57], .012);
  box(shell, m.tailLed, [.292, .015, .013], [0, 1.357, -1.589], .006);
  box(shell, m.black, [.048, .025, .075], [0, 1.447, -.943], .010);
  rod(shell, m.black, [0, 1.451, -.947], [0, 1.606, -1.069], .0055, 8);
  addSideMirrors(shell, m.roofPaint, m.glossBlack, m, .798, 1.008, .788);
  // Small tailgate emblems seen in the Taiwan 360° rear view.
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 92;
    const context = canvas.getContext("2d");
    if (context) {
      context.font = "italic 800 66px Arial";
      context.textBaseline = "middle";
      context.textAlign = "center";
      context.fillStyle = "#dce1e3";
      context.fillText("SWIFT", 192, 44);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const badgeMaterial = new THREE.MeshStandardMaterial({ map: texture, roughness: .31, metalness: .38, alphaTest: .4 });
      const badge = new THREE.Mesh(new THREE.PlaneGeometry(.137, .033), badgeMaterial);
      badge.position.set(...rear(.42, .773, .011));
      badge.rotation.y = Math.PI - .085;
      shell.add(badge);
    }
  }
  const plates = new THREE.Group();
  addPlates(plates, "SWIFT", front(0, .367, .043), rear(0, .241, .027));
  for (const plate of plates.children) plate.scale.set(1.19, 1.07, 1);
  shell.add(plates);

  const stock = car.wheels("machined"), black = car.wheels("blackSport");
  black.visible = false;
  const options = {
    spoiler: buildOption("Swift hatch spoiler", m, (g) => {
      const spoiler = (x: number, v: number, d: number): [number, number, number] => {
        const y = 1.401 - 0.043 * x * x + 0.024 * v;
        return [x * 0.673, y + d, -1.54 - v * 0.185 + 0.055 * x * x];
      };
      panel(
        g,
        m.glossBlack,
        spoiler,
        [[-0.95, 0], [-1, 0.61], [-0.89, 1], [0.89, 1], [1, 0.61], [0.95, 0]],
        [0, 1, 0],
        0.012,
        0.035,
      );
      for (const sign of [-1, 1]) box(g, m.glossBlack, [0.09, 0.062, 0.145], [sign * 0.565, 1.365, -1.557], 0.022);
      stroke(g, m.glossBlack, spoiler, [[-0.89, 1], [0, 1], [0.89, 1]], 0.011, 0.012);
    }),
    aeroKit: buildOption("Swift lower aero trim", m, (g) => {
      for (const end of [-1, 1] as const) {
        panel(
          g,
          m.glossBlack,
          car.face(end),
          [[-1, 0.123], [-0.71, 0.052], [0.71, 0.052], [1, 0.123], [0.967, -0.025], [0.70, -0.052], [-0.70, -0.052], [
            -0.967,
            -0.025,
          ]],
          [0, 0, end],
          0.021,
        );
      }
      for (const sign of [-1, 1] as const) {
        panel(
          g,
          m.glossBlack,
          car.side(sign),
          [[-0.92, 0.224], [-0.71, 0.254], [0.60, 0.24], [0.828, 0.265], [0.806, 0.19], [-0.90, 0.185]],
          [sign, 0, 0],
          0.024,
        );
      }
    }),
    roofBox: buildOption("Swift roof basket", m, (g) => {
      const feet = [-0.94, -0.20];
      for (const z of feet) {
        box(g, m.alloy, [1.23, 0.035, 0.066], [0, 1.489, z], 0.015);
        for (const sign of [-1, 1]) box(g, m.trim, [0.077, 0.082, 0.11], [sign * 0.563, 1.458, z], 0.024);
      }
      const pts: [number, number, number][] = [
        [-0.412, 1.578, -1.16],
        [0.412, 1.578, -1.16],
        [0.465, 1.578, -1.09],
        [0.465, 1.578, -0.04],
        [0.412, 1.557, 0.072],
        [-0.412, 1.557, 0.072],
        [-0.465, 1.578, -0.04],
        [-0.465, 1.578, -1.09],
      ];
      for (let i = 0; i < pts.length; i++) rod(g, m.glossBlack, pts[i], pts[(i + 1) % pts.length], 0.014);
      for (const z of feet) for (const sign of [-1, 1]) rod(g, m.trim, [sign * 0.44, 1.50, z], [sign * 0.465, 1.577, z], 0.016);
      for (const x of [-0.36, -0.18, 0, 0.18, 0.36]) box(g, m.trim, [0.04, 0.025, 1.12], [x, 1.518, -0.56], 0.01);
    }),
    visors: buildOption("Swift fitted side visors", m, (g) => {
      for (const sign of [-1, 1] as const) {
        for (const [a, b] of [[0.143, 0.5], [0.531, 0.957]]) {
          panel(g, m.smokedGlass, car.cabinSide(sign), [[a, 0.961], [b, 0.961], [b + 0.016, 0.80], [a, 0.826]], [sign, 0, 0], 0.018);
        }
      }
    }),
  };
  const model = new THREE.Group();
  model.name = "SWIFT";
  model.add(batchParts(shell, "Swift unibody"), stock, black, ...Object.values(options));
  return {
    model,
    configure(paint, accessories) {
      m.paint.color.set(paint.hex);
      handlePocket.color.copy(m.paint.color).multiplyScalar(0.58);
      m.roofPaint.color.set(paint.secondaryHex ?? paint.hex);
      stock.visible = !accessories.has("blackWheels");
      black.visible = !stock.visible;
      for (const [id, group] of Object.entries(options)) group.visible = accessories.has(id);
    },
  };
}
