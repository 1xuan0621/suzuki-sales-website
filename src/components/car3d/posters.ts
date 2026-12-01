import type { StaticImageData } from "next/image";
import type { CarId } from "@/data/site";
import carry from "../../../public/images/carry-3d.webp";
import eVitara from "../../../public/images/e-vitara-3d.webp";
import jimny from "../../../public/images/jimny-3d.webp";
import sCross from "../../../public/images/s-cross-3d.webp";
import swift from "../../../public/images/swift-3d.webp";
import vitara from "../../../public/images/vitara-3d.webp";

export const carPosters: Record<CarId, StaticImageData> = {
  swift,
  "e-vitara": eVitara,
  vitara,
  "s-cross": sCross,
  carry,
  jimny,
};
