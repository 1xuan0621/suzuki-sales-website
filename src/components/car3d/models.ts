import type { CarId } from "@/data/site";
import type { JimnyAccessoryId } from "../jimny3d/configuration";
import type { CarModelHandle } from "./modelParts";

// Only the vehicle whose viewer is in sight needs geometry and accessory builders.
export async function loadCarBuilder(carId: CarId): Promise<() => CarModelHandle> {
  switch (carId) {
    case "swift":
      return (await import("./swift")).createSwift;
    case "e-vitara":
      return (await import("./eVitara")).createEVitara;
    case "vitara":
      return (await import("./vitara")).createVitara;
    case "s-cross":
      return (await import("./sCross")).createSCross;
    case "carry":
      return (await import("./carry")).createCarry;
    case "jimny": {
      const { createJimny, configureJimny } = await import("../jimny3d/model");
      return () => {
        const model = createJimny();
        return {
          model,
          configure(paint, accessories) {
            configureJimny(model, paint, accessories as ReadonlySet<JimnyAccessoryId>);
          },
        };
      };
    }
  }
}
