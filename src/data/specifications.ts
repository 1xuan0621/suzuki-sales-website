import type { CarId } from "./site";

type SpecificationLocale = "zh-TW" | "en";
type SpecificationValue = string | number | readonly (string | number)[];
type SpecificationFacts = Record<string, SpecificationValue>;

// Templates describe equipment variants; Taiwan-market measurements and model
// identifiers are kept once in the facts below, shared by every language.
const templates = {
  electricPowertrain: {
    "zh-TW": "動力系統：純電馬達（{batteryKwh} kWh 電池）",
    en: "Powertrain: electric motors with a {batteryKwh} kWh battery",
  },
  electricDrive: {
    "zh-TW": "驅動方式：{frontDrive} 前驅／{allWheelDrive} 四驅",
    en: "Drive: {frontDrive} front-wheel drive or {allWheelDrive} all-wheel drive",
  },
  electricRange: {
    "zh-TW": "續航里程：{frontDrive} 約 {frontRangeKm} km／{allWheelDrive} 約 {allWheelRangeKm} km（{rangeStandard} 測試值）",
    en: "{rangeStandard} range: approximately {frontRangeKm} km ({frontDrive}) or {allWheelRangeKm} km ({allWheelDrive})",
  },
  chargingConnections: {
    "zh-TW": "充電介面：AC {acConnector}（{acStandard}）／DC {dcConnector}",
    en: "Charging: AC {acConnector} ({acStandard}) and DC {dcConnector}",
  },
  fastCharging: {
    "zh-TW": "DC 快充：{chargeStartPercent}%→{chargeEndPercent}% 約 {chargeMinutes} 分鐘（原廠室溫測試目標值）",
    en: "DC fast charging: {chargeStartPercent}%–{chargeEndPercent}% in approximately {chargeMinutes} minutes (room-temperature development target)",
  },
  threeCylinderHybrid: {
    "zh-TW": "引擎：{engineLitres}L 直列三缸 + {hybridVolts}V 輕油電",
    en: "Engine: {engineLitres}L three-cylinder petrol with {hybridVolts}V mild hybrid",
  },
  fourCylinderPetrol: {
    "zh-TW": "引擎：{engineLitres}L 直列四缸",
    en: "Engine: {engineLitres}L four-cylinder petrol",
  },
  directInjectionHybrid: {
    "zh-TW": "引擎：{engineLitres}L {engineName} 缸內直噴渦輪 + {hybridVolts}V 輕油電",
    en: "Engine: {engineLitres}L {engineName} direct-injection turbo with {hybridVolts}V mild hybrid",
  },
  turboHybrid: {
    "zh-TW": "引擎：{engineLitres}L {engineName} + {hybridVolts}V 輕油電",
    en: "Engine: {engineLitres}L {engineName} turbo with {hybridVolts}V mild hybrid",
  },
  power: {
    "zh-TW": "馬力：{powerPs} PS / {powerRpm} rpm",
    en: "Power: {powerPs} PS at {powerRpm} rpm",
  },
  torque: {
    "zh-TW": "扭力：{torqueKgm} kgm / {torqueRpm} rpm",
    en: "Torque: {torqueKgm} kgm at {torqueRpm} rpm",
  },
  torqueRange: {
    "zh-TW": "扭力：{torqueKgm} kgm / {torqueRpmStart}–{torqueRpmEnd} rpm",
    en: "Torque: {torqueKgm} kgm at {torqueRpmStart}–{torqueRpmEnd} rpm",
  },
  officialFuelEconomy: {
    "zh-TW": "油耗：{fuelEconomyKml} km/L（官方能源效率標示）",
    en: "Official fuel economy: {fuelEconomyKml} km/L",
  },
  fuelEconomy: {
    "zh-TW": "油耗：{fuelEconomyKml} km/L",
    en: "Official fuel economy: {fuelEconomyKml} km/L",
  },
  dimensions: {
    "zh-TW": "尺寸：{dimensionsMm} mm",
    en: "Dimensions (L × W × H): {dimensionsMm} mm",
  },
  foldingBoot: {
    "zh-TW": "行李廂：{bootLitres} L（後座傾倒 {expandedBootLitres} L）",
    en: "Boot: {bootLitres} L; {expandedBootLitres} L with the rear seats folded",
  },
  maximumBoot: {
    "zh-TW": "行李廂：{bootLitres} L（最大 {expandedBootLitres} L）",
    en: "Boot: {bootLitres} L; maximum {expandedBootLitres} L",
  },
  fullSpeedSafety: {
    "zh-TW": "安全：全速域 {assistance} + {airbags} SRS 氣囊",
    en: "Driver assistance and safety: full-speed {assistance} and {airbags} SRS airbags",
  },
  safety: {
    "zh-TW": "安全：{assistance} + {airbags} SRS 氣囊",
    en: "Driver assistance and safety: {assistance} and {airbags} SRS airbags",
  },
  surroundCameraSafety: {
    "zh-TW": "安全：{assistance} + {cameraDegrees}° 環景 + {airbags} SRS 氣囊",
    en: "Driver assistance and safety: {assistance}, {cameraDegrees}° camera and {airbags} SRS airbags",
  },
  partTimeDrive: {
    "zh-TW": "驅動：分時四驅 {driveSystem} 加力箱（{driveModes}）",
    en: "Drive: part-time {driveSystem} with a transfer case ({driveModes})",
  },
  allWheelDrive: {
    "zh-TW": "驅動：{driveSystem} 適時四輪傳動（{driveModes}）",
    en: "Drive: {driveSystem} four-wheel drive ({driveModes})",
  },
  frontWheelDrive: {
    "zh-TW": "驅動：{driveSystem} 前驅",
    en: "Drive: {driveSystem} front-wheel drive",
  },
  ladderFrame: {
    "zh-TW": "底盤：階梯式大樑底盤（Ladder Frame）",
    en: "Chassis: ladder frame",
  },
  wirelessTouchscreen: {
    "zh-TW": "座艙：{screenInches} 吋觸控螢幕，支援無線 {phonePlatformA}／{phonePlatformB}",
    en: "Cabin: {screenInches}-inch touchscreen with wireless {phonePlatformA} and {phonePlatformB}",
  },
  payload: {
    "zh-TW": "載重：{payloadKg} kg",
    en: "Payload: {payloadKg} kg",
  },
  threeSideCargoBed: {
    "zh-TW": "貨台：{cargoDimensionsMm} mm（三邊可開）",
    en: "Cargo bed (L × W × H): {cargoDimensionsMm} mm, with three opening sides",
  },
  warranty: {
    "zh-TW": "保固：{warrantyYears}年或{warrantyKm}公里原廠保固",
    en: "Manufacturer warranty: {warrantyYears} years or {warrantyKm} km; confirm the applicable terms",
  },
} as const;

const boosterjetHybridFacts = {
  engineLitres: 1.4,
  engineName: "BOOSTERJET",
  hybridVolts: 48,
  powerPs: 110.02,
  powerRpm: 4400,
  torqueKgm: 23.97,
  torqueRpmStart: 2000,
  torqueRpmEnd: 2500,
  assistance: ["ACC", "LKA", "DSBS II"],
  airbags: 6,
} as const;

const specifications: Record<CarId, {
  facts: SpecificationFacts;
  rows: (keyof typeof templates)[];
}> = {
  "e-vitara": {
    facts: {
      // Taiwan Suzuki e VITARA spec sheet (2026.10) & model page, reviewed 2026-12-06:
      // https://www.taiwansuzuki.com.tw/uploads/car_list/179204855427.pdf
      // https://www.taiwansuzuki.com.tw/cars/eVITARA
      batteryKwh: 61,
      frontDrive: "2WD",
      allWheelDrive: "ALLGRIP-e",
      frontMotorKw: 128,
      rearMotorKw: 47.6,
      frontRangeKm: 516,
      allWheelRangeKm: 444,
      // Same Taiwan Suzuki specification sheet, p. 2, energy efficiency checked 2026-12-15.
      frontKmPerKwh: 7.6,
      allWheelKmPerKwh: 6.6,
      rangeStandard: "NEDC",
      acConnector: "Type 1",
      acStandard: "J1772",
      dcConnector: "CCS1",
      chargeMinutes: 45,
      chargeStartPercent: 10,
      chargeEndPercent: 80,
      seats: 5,
      // Empty weights in the six Taiwanese Suzuki spec sheets linked from site.ts,
      // checked 2026-12-28. eVitara weights follow 2WD / ALLGRIP-e order.
      curbWeightKg: [1789, 1889],
      dimensionsMm: [4275, 1800, 1635],
      bootLitres: 238,
      slidForwardBootLitres: 306,
      rearSeatSlideMm: 160,
    },
    rows: ["electricPowertrain", "electricDrive", "electricRange", "chargingConnections", "fastCharging", "dimensions"],
  },
  swift: {
    facts: {
      // Taiwan Suzuki Swift specification sheet p. 2, reviewed 2026-12-04:
      // https://www.taiwansuzuki.com.tw/uploads/car_list/178781313014.pdf
      driveSystem: "2WD",
      seats: 5,
      engineLitres: 1.2,
      hybridVolts: 12,
      powerPs: 81,
      powerRpm: 5700,
      fuelEconomyKml: 24.5,
      curbWeightKg: 945,
      dimensionsMm: [3860, 1735, 1480],
      bootLitres: 265,
      expandedBootLitres: 579,
      assistance: ["ACC", "LKA", "DSBS II"],
      airbags: 6,
    },
    rows: ["threeCylinderHybrid", "power", "officialFuelEconomy", "dimensions", "foldingBoot", "fullSpeedSafety"],
  },
  jimny: {
    facts: {
      engineLitres: 1.5,
      powerPs: 102,
      powerRpm: 6000,
      driveSystem: "4WD",
      driveModes: ["2H", "4H", "4L"],
      curbWeightKg: 1125,
      dimensionsMm: [3650, 1645, 1705],
      fuelEconomyKml: 14.5,
      assistance: ["ACC", "DSBS II", "LDP"],
      airbags: 6,
      screenInches: 9,
      phonePlatformA: "Apple CarPlay",
      phonePlatformB: "Android Auto",
    },
    rows: ["fourCylinderPetrol", "power", "partTimeDrive", "dimensions", "officialFuelEconomy", "ladderFrame", "safety", "wirelessTouchscreen"],
  },
  vitara: {
    facts: {
      // Taiwan Suzuki VITARA specification sheet (2026.10), reviewed 2026-12-06:
      // https://www.taiwansuzuki.com.tw/uploads/car_list/179204924427.pdf
      ...boosterjetHybridFacts,
      seats: 5,
      curbWeightKg: 1285,
      dimensionsMm: [4170, 1775, 1600],
      driveSystem: "ALLGRIP",
      driveModes: ["Auto", "Sport", "Snow", "Lock"],
      fuelEconomyKml: 17.4,
      bootLitres: 375,
      expandedBootLitres: 710,
    },
    rows: ["directInjectionHybrid", "power", "torqueRange", "allWheelDrive", "officialFuelEconomy", "dimensions", "maximumBoot", "safety"],
  },
  "s-cross": {
    facts: {
      // Taiwan Suzuki S-CROSS specification sheet (2026.09), reviewed 2026-12-06:
      // https://www.taiwansuzuki.com.tw/uploads/car_list/179015081377.pdf
      ...boosterjetHybridFacts,
      seats: 5,
      curbWeightKg: 1330,
      dimensionsMm: [4305, 1785, 1585],
      fuelEconomyKml: 19.1,
      bootLitres: 440,
      expandedBootLitres: 1230,
      driveSystem: "2WD",
      cameraDegrees: 360,
    },
    rows: ["turboHybrid", "power", "torqueRange", "officialFuelEconomy", "dimensions", "foldingBoot", "frontWheelDrive", "surroundCameraSafety"],
  },
  carry: {
    facts: {
      // Taiwan Suzuki CARRY brochure p. 6 & spec sheet, reviewed 2026-12-06:
      // https://www.taiwansuzuki.com.tw/uploads/car_list/169336217741.pdf
      // https://www.taiwansuzuki.com.tw/uploads/car_list/169336257999.pdf
      driveSystem: "RWD",
      seats: 2,
      curbWeightKg: 1095,
      dimensionsMm: [4195, 1765, 1905],
      engineLitres: 1.5,
      powerPs: 96.6,
      powerRpm: 5600,
      torqueKgm: 13.8,
      torqueRpm: 4400,
      payloadKg: 915,
      cargoDimensionsMm: [2565, 1660, 290],
      fuelEconomyKml: 14.7,
      warrantyYears: 3,
      warrantyKm: 100000,
    },
    rows: ["fourCylinderPetrol", "power", "torque", "payload", "threeSideCargoBed", "dimensions", "fuelEconomy", "warranty"],
  },
};

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 10 });
const chineseDigits = "零一二三四五六七八九";

function chineseWarrantyNumber(value: number): string {
  if (Number.isInteger(value) && value >= 0 && value < 10) return chineseDigits[value];
  if (value >= 10 && value < 100 && Number.isInteger(value)) {
    return `${value < 20 ? "" : chineseDigits[Math.floor(value / 10)]}十${value % 10 ? chineseDigits[value % 10] : ""}`;
  }
  if (value >= 10000 && value % 10000 === 0) return `${chineseWarrantyNumber(value / 10000)}萬`;
  return numberFormat.format(value);
}

function formatFact(key: string, value: SpecificationValue, locale: SpecificationLocale): string {
  if (typeof value === "number") {
    return locale === "zh-TW" && (key === "warrantyYears" || key === "warrantyKm")
      ? chineseWarrantyNumber(value)
      : numberFormat.format(value);
  }
  if (typeof value === "string") return value;
  const separator = key === "dimensionsMm" || key === "cargoDimensionsMm"
    ? " × "
    : key === "driveModes"
      ? locale === "zh-TW" ? "／" : " / "
      : locale === "zh-TW" ? " + " : ", ";
  return value.map((part) => typeof part === "number" ? numberFormat.format(part) : part).join(separator);
}

export type CarSpecificationMessage = {
  template: string;
  values: Record<string, string | number>;
};

// Other languages translate these stable English templates and interpolate the
// same values; a specification update does not invalidate their message keys.
export function getCarSpecificationMessages(id: CarId, locale: SpecificationLocale = "en"): CarSpecificationMessage[] {
  const { facts, rows } = specifications[id];
  return rows.map((row) => {
    const template = templates[row][locale];
    const values = Object.fromEntries([...template.matchAll(/\{(\w+)\}/g)].map(([, key]) => {
      if (!(key in facts)) throw new Error(`Missing specification fact: ${id}.${key}`);
      return [key, formatFact(key, facts[key], locale)];
    }));
    return { template, values };
  });
}

export function getCarSpecifications(id: CarId, locale: SpecificationLocale = "zh-TW"): string[] {
  return getCarSpecificationMessages(id, locale).map(({ template, values }) =>
    template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key])),
  );
}

// Comparison views read the same facts without parsing translated specification text.
export function getCarSpecificationFacts(id: CarId): Readonly<SpecificationFacts> {
  return specifications[id].facts;
}

// Every preview answers the same four questions in the same position.
const previewFields = [
  ["powertrain", "動力"],
  ["efficiency", "官方油耗／續航"],
  ["space", "空間／載物"],
  ["equipment", "行車配備"],
] as const;
type PreviewField = typeof previewFields[number][0];

const previewSpecifications: Record<CarId, Record<PreviewField, string>> = {
  "e-vitara": {
    powertrain: "純電馬達\n{batteryKwh} kWh 電池",
    efficiency: "約 {frontRangeKm}／{allWheelRangeKm} km\n前驅／四驅・{rangeStandard}",
    space: "行李廂 {bootLitres} L\n後座滑至最前 {slidForwardBootLitres} L",
    equipment: "{frontDrive} 前驅\n{allWheelDrive} 四驅",
  },
  swift: {
    powertrain: "{engineLitres}L\n{hybridVolts}V 輕油電",
    efficiency: "{fuelEconomyKml} km/L",
    space: "行李廂 {bootLitres} L\n後座傾倒 {expandedBootLitres} L",
    equipment: "{airbags} SRS 氣囊\n全速域 ACC",
  },
  jimny: {
    powertrain: "{engineLitres}L 汽油引擎\n{powerPs} PS",
    efficiency: "{fuelEconomyKml} km/L",
    // Same Taiwan-model seating facts as car-usage.ts and the Jimny full page.
    space: "三門四人座\n後座 50/50 傾倒",
    equipment: "{driveModes}\n加力箱四驅",
  },
  vitara: {
    powertrain: "{engineLitres}L 渦輪\n{hybridVolts}V 輕油電",
    efficiency: "{fuelEconomyKml} km/L",
    space: "行李廂 {bootLitres} L\n最大 {expandedBootLitres} L",
    equipment: "{driveSystem}\n適時四驅",
  },
  "s-cross": {
    powertrain: "{engineLitres}L 渦輪\n{hybridVolts}V 輕油電",
    efficiency: "{fuelEconomyKml} km/L",
    space: "椅背調整後 {bootLitres} L\n後座傾倒 {expandedBootLitres} L",
    equipment: "{cameraDegrees}° 環景\n{airbags} SRS 氣囊",
  },
  carry: {
    powertrain: "{engineLitres}L 汽油引擎\n{powerPs} PS",
    efficiency: "{fuelEconomyKml} km/L",
    space: "載重 {payloadKg} kg\n三邊開啟貨台",
    equipment: "後輪驅動",
  },
};

export function getCarPreviewSpecifications(id: CarId) {
  const { facts } = specifications[id];
  const interpolate = (template: string) => template.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (!(key in facts)) throw new Error(`Missing specification fact: ${id}.${key}`);
    return formatFact(key, facts[key], "zh-TW");
  });
  return previewFields.map(([field, label]) => ({ label, value: interpolate(previewSpecifications[id][field]) }));
}
