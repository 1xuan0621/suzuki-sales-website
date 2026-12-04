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
  m.clearLens.opacity = 0.075;
  m.clearLens.roughness = 0.18;
  m.clearLens.envMapIntensity = 0.32;
  const lampBack = m.black.clone();
  lampBack.name = "Swift headlamp housing";
  lampBack.color.setHex(0x222831);
  lampBack.roughness = 0.42;
  const reflectorPocket = m.steel.clone();
  reflectorPocket.name = "Swift smoked reflector";
  reflectorPocket.color.setHex(0x555d62);
  reflectorPocket.roughness = .42;
  for (const finish of [m.paint, m.roofPaint]) {
    finish.roughness = 0.40;
    finish.metalness = 0.45;
    finish.envMapIntensity = 0.65;
    finish.shadowSide = THREE.DoubleSide;
  }
  m.glass.color.setHex(0x252a2b);
  m.glass.opacity = 0.70;
  m.glass.roughness = 0.19;
  m.glass.envMapIntensity = 0.19;
  m.alloy.roughness = 0.32;
  const handlePocket = m.paint.clone();
  handlePocket.name = "Swift handle well";
  const lensGlass = m.glass.clone();
  lensGlass.name = "Swift projector lens";
  lensGlass.color.setHex(0x587283);
  lensGlass.vertexColors = false;
  lensGlass.transparent = false;
  lensGlass.depthWrite = true;
  lensGlass.metalness = .32;
  const car = bodywork(shell, m, {
    // Match the Taiwan showroom's side elevation to the 2,450 mm wheelbase.
    belt: [
      [-1.93, 0.756, 0.942],
      [-1.75, 0.798, 1.011],
      [-1.35, 0.827, 1.03],
      [-0.76, 0.831, 1.013],
      [0.06, 0.828, 0.991],
      [0.82, 0.824, 0.977],
      [1.12, 0.824, 0.954],
      [1.38, 0.830, 0.918],
      [1.68, 0.820, 0.875],
      [1.93, 0.776, 0.817],
    ],
    floor: 0.205,
    axles: [-1.26, 1.19],
    // 185/55R16: 16 × 25.4 / 2 + 185 × 0.55 = 304.95 mm.
    tire: 0.30495,
    tireWidth: 0.185,
    rim: 0.2032,
    track: 1.480,
    rearTrack: 1.485,
    opening: 0.349,
    angular: false,
    endSweep: [0.237, 0.30],
    cabin: [[-1.78, -1.375, 0.592, 1.365], [-1.23, -1.02, 0.647, 1.419], [-0.44, -0.38, 0.677, 1.443], [0.28, 0.17, 0.656, 1.435], [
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
  // The factory insert is broad and subtly inset under the painted fascia.
  const grilleSurface = (u: number, v: number, d: number) => front(u * 1.10, .019 + v * .977, d);
  panel(shell, m.glossBlack, grilleSurface, grille, [0, 0, 1], 0.007, 0.071, 0.035);
  const grilleSlats = m.trim.clone();
  grilleSlats.name = "Swift grille cell";
  grilleSlats.color.setHex(0x1a1c1e);
  for (let row = 0; row < 4; row++) {
    const v = .344 + row * .108;
    for (let column = -5; column <= 5; column++) {
      const u = (column + (row % 2) * .5) * .124;
      if (Math.abs(u) > [.405, .498, .552, .529][row]) continue;
      // Flat, staggered cells with a kick at each end, as on the moulded insert.
      panel(
        shell,
        grilleSlats,
        grilleSurface,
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
      stroke(shell, grilleSlats, grilleSurface, [[u + .052, v + .01], [u + .063, v - .025], [u + .04, v - .055]], .004, .012);
    }
  }
  panel(
    shell,
    m.black,
    grilleSurface,
    [[-.195, .739], [.195, .739], [.157, .633], [.113, .615], [-.116, .615], [-.16, .633]],
    [0, 0, 1],
    .018,
    .018,
    .035,
  );
  // The dark lower valance has a rolled lip below a separate inset air slot.
  const valance = (u: number, v: number, d: number) => front(u, v, d + .009 + .012 * Math.exp(-Math.pow((v - .045) / .06, 2)));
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
    const flank = car.side(sign), lens = car.headlamp(sign), sideGlass = car.cabinSide(sign);
    // The Taiwan headlamp sweeps across the nose to the wing in one shallow wedge.
    const optics = (u: number, v: number, d: number) =>
      lens(.723 + (u - .65) * 1.07, .993 + (v - 1) * .755, d);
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
    // The projector sits high in its own rectangular bezel, above the light guide.
    panel(shell, lampBack, optics, [[.831,.787],[.834,.903],[.855,.924],[.927,.922],[.944,.897],[.938,.788],[.917,.77],[.849,.77]], outward, .012, .012, .016);
    const projector: Point[] = Array.from({ length: 24 }, (_, i) => [
      .897 + .022 * Math.cos(i * Math.PI / 12), .851 + .052 * Math.sin(i * Math.PI / 12),
    ]);
    panel(shell, m.steel, optics, projector, outward, .014, .002, .012);
    const glassDome = (u: number, v: number, d: number) => {
      const radius = ((u - .897) / .022) ** 2 + ((v - .851) / .052) ** 2;
      return optics(u, v, d + .009 * Math.max(0, 1 - radius));
    };
    panel(shell, lensGlass, glassDome, projector.map(([u, v]) => [
      .897 + (u - .897) * .74, .851 + (v - .851) * .80,
    ]), outward, .016, .002, .012);
    panel(shell, m.silver, glassDome, [[.892,.862],[.896,.873],[.902,.871],[.901,.859]], outward, .018, .004, .01);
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
    for (const u of [.759, .798, .837, .876]) {
      panel(shell, m.silver, optics, [[u,.573],[u+.024,.578],[u+.028,.590],[u+.004,.590]], outward, .014, .002, .012);
    }
    panel(shell, m.clearLens, optics, head, outward, .018, .028, .022);
    stroke(
      shell,
      m.trim,
      car.deck,
      [[sign * .942, 1.61], [sign * .925, 1.47], [sign * .906, 1.29], [sign * .903, 1.07]],
      .0028,
      .002,
    );
    // In lamp coordinates x runs from the hatch cut to the quarter panel.
    // Mirroring this coordinate frame makes the two C guides open outwards.
    const tailOut: Position = [sign, 0, -1];
    const tailGuide = (u: number, height: number, d: number): Position => {
      if (u > 1) return flank(-1.93 + (u - 1) * 1.31, height, d);
      const floor = rear(sign * u, 0, 0)[1];
      const belt = rear(sign * u, 1, 0)[1];
      const p = rear(sign * u, (height - floor) / (belt - floor), 0);
      const angle = THREE.MathUtils.smoothstep(u, .56, 1) * Math.PI / 2;
      return [p[0] + sign * d * Math.sin(angle), height, p[2] - d * Math.cos(angle)];
    };
    const rearLens = (x: number, y: number, offset: number): Position => {
      // Set lens heights in metres. Following the deck's crown would roll the
      // outer ends of both red arms down behind the painted body.
      const u = THREE.MathUtils.lerp(.537 + .164 * y, 1.112, x);
      const height = .631 + .304 * y - x * (.056 - .041 * y);
      const depth = offset + .009 * Math.sin(Math.PI * x) * Math.sin(Math.PI * y);
      const a = tailGuide(u - .028, height, depth);
      const b = tailGuide(u, height, depth);
      const c = tailGuide(u + .028, height, depth);
      return [(a[0] + 2 * b[0] + c[0]) / 4, height, (a[2] + 2 * b[2] + c[2]) / 4];
    };

    const housing: Point[] = [
      [.010, .035], [.025, .793], [.044, .968], [.094, .995], [.842, .994],
      [.938, .928], [.988, .817], [.992, .673], [.959, .348], [.892, .113],
      [.817, .023], [.748, .005], [.123, .016],
    ];
    panel(shell, m.glossBlack, rearLens, housing, tailOut, .008, .034, .090);
    const lightGuide: Point[] = [
      [.080, .302], [.094, .837], [.142, .880], [.828, .888], [.868, .859],
      [.875, .810], [.212, .770], [.187, .428], [.780, .442], [.815, .420],
      [.797, .377], [.757, .347],
    ];
    panel(shell, m.tailLed, rearLens, lightGuide, tailOut, .020, .024, .085);

    // Stacked smoked chambers have separate optical elements behind the clear cover.
    panel(shell, reflectorPocket, rearLens, [
      [.227, .610], [.250, .753], [.730, .771], [.753, .740], [.732, .633],
    ], tailOut, .017, .015, .095);
    panel(shell, reflectorPocket, rearLens, [
      [.199, .443], [.221, .568], [.704, .593], [.723, .558], [.689, .463],
    ], tailOut, .017, .016, .095);

    for (const x of [.430, .493, .556]) {
      const optic: Point[] = Array.from({ length: 16 }, (_, i) => {
        const angle = i * Math.PI / 8;
        return [x + .024 * Math.cos(angle), .692 + .045 * Math.sin(angle)];
      });
      const convexOptic = (u: number, v: number, d: number) => {
        const r = ((u - x) / .024) ** 2 + ((v - .692) / .045) ** 2;
        return rearLens(u, v, d + .0045 * Math.max(0, 1 - r));
      };
      panel(shell, m.steel, convexOptic, optic, tailOut, .021, .003, .038);
      panel(shell, reflectorPocket, convexOptic, optic.map(([u, v]) => [
        x + (u - x) * .60, .692 + (v - .692) * .68,
      ]), tailOut, .022, .002, .038);
    }
    // The lower reflector is prismatic rather than a second row of round LEDs.
    for (const x of [.325, .400, .475, .550]) {
      panel(shell, m.alloy, rearLens, [
        [x, .480], [x + .012, .548], [x + .052, .543], [x + .040, .482],
      ], tailOut, .020, .004, .055);
      stroke(shell, m.steel, rearLens, [[x + .008, .490], [x + .043, .535]], .0017, .022);
    }
    panel(shell, m.alloyDark, rearLens, [
      [.059, .192], [.075, .281], [.700, .301], [.720, .255], [.686, .191], [.229, .175],
    ], tailOut, .017, .018, .085);
    panel(shell, reflectorPocket, rearLens, [
      [.092, .212], [.102, .262], [.642, .274], [.656, .224],
    ], tailOut, .020, .006, .085);
    stroke(shell, m.steel, rearLens, [[.110, .225], [.338, .230], [.638, .242]], .0018, .022);
    panel(shell, m.silver, rearLens, [
      [.589, .200], [.602, .266], [.667, .269], [.681, .239], [.669, .208],
    ], tailOut, .021, .008, .070);
    const cover: Point[] = housing.map(([x, y]) => [.5 + (x - .5) * .972, .5 + (y - .5) * .972]);
    panel(shell, m.clearLens, rearLens, cover, tailOut, .025, .032, .090);
    panel(
      shell,
      m.glossBlack,
      sideGlass,
      [[0, 0], [.183, .014], [.214, .135], [.191, .590], [.161, .84], [.107, .98], [0, 1]],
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
      [[0,.85],[.105,.857],[.20,.878],[.35,.893],[.80,.897],[.907,.86],[.99,.79],[1,1],[0,1]],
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
    ) stroke(shell, m.trim, flank, pts as Point[], .0026, .0027);
    for (const [z, y] of [[-.130, .864], [-1.094, .893]]) {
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
        .012,
        .014,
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
  // Seat the rigid emblem tangent to the sloped hatch across its full height.
  const badgeHeight = .771;
  const lower = rear(0, badgeHeight - .05, 0);
  const upper = rear(0, badgeHeight + .05, 0);
  const rearBadge = addSuzukiBadge(shell, m.chrome, rear(0, badgeHeight, .004), .075, true);
  rearBadge.rotation.x = Math.atan2(upper[2] - lower[2], upper[1] - lower[1]);
  panel(shell, m.black, rear, [[-.091,.449],[.091,.449],[.069,.424],[-.069,.424]], [0,0,-1], .007, .007);
  const release = rear(0, .620, .009);
  box(shell, m.trim, [.034,.026,.018], release, .008);
  // The plate sits in a body-colour recess; the short black brow houses its lamps.
  panel(shell, m.trim, rear, [[-.301,.336],[-.261,.349],[.261,.349],[.301,.336],[.255,.321],[-.255,.321]], [0,0,-1], .006,.010);
  panel(shell, m.trim, rear, [[-.80,.022],[-.48,.052],[.48,.052],[.80,.022],[.69,-.006],[-.69,-.006]], [0,0,-1], .003,.014);
  panel(shell, m.red, rear, [[-.113,.008],[-.103,.077],[.103,.077],[.113,.008],[.083,-.014],[-.083,-.014]], [0,0,-1], .009,.014);
  panel(shell, m.chrome, rear, [[-.514,.584],[-.363,.572],[-.363,.544],[-.514,.555]], [0,0,-1], .008, .005);
  panel(shell, lensGlass, rear, [[-.485,.574],[-.378,.565],[-.378,.553],[-.485,.562]], [0,0,-1], .010, .002);
  for (const sign of [-1, 1]) {
    const reflector = [[sign*.592,.207],[sign*.800,.219],[sign*.842,.191],[sign*.617,.176]] as Point[];
    panel(shell,m.trim,rear,reflector,[0,0,-1],.005,.010);
    stroke(shell,m.red,rear,[[sign*.632,.197],[sign*.780,.208]],.006,.010);
  }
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
      const geometry = new THREE.PlaneGeometry(1, 1, 10, 2);
      const vertices = geometry.getAttribute("position");
      for (let i = 0; i < vertices.count; i++) {
        vertices.setXYZ(i, ...rear(.458 - vertices.getX(i) * .242, .791 + vertices.getY(i) * .058, .007));
      }
      geometry.computeVertexNormals();
      shell.add(new THREE.Mesh(geometry, badgeMaterial));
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
      m.paint.color.set(paint.hex).multiplyScalar(.65);
      handlePocket.color.copy(m.paint.color).multiplyScalar(0.43);
      m.roofPaint.color.set(paint.secondaryHex ?? paint.hex).multiplyScalar(.65);
      stock.visible = !accessories.has("blackWheels");
      black.visible = !stock.visible;
      for (const [id, group] of Object.entries(options)) group.visible = accessories.has(id);
    },
  };
}
