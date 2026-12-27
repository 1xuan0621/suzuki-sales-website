"use client";

import { useSearchParams } from "next/navigation";
import Car3DViewer, { type Car3DPreset } from "@/components/jimny3d/JimnyViewer";
import type { ColorOption } from "@/data/site";

const jimnyPresets: Car3DPreset[] = [
  { id: "camp", label: "山系軍綠露營風", color: "軍綠", parts: ["rack", "steps", "ladder"], env: "urban" },
  { id: "pink", label: "櫻花粉客製風", color: "櫻花嫩粉", parts: ["pinkRims"], env: "studio" },
  { id: "black-lift", label: "黑化舉升越野風", color: "黑", parts: ["lift", "lights", "rack"], env: "urban" },
  { id: "ivory-stock", label: "經典米色原車", color: "米", parts: [], env: "urban" },
];

export default function Jimny3DToolClient({ colors, sourceUrl }: { colors: ColorOption[]; sourceUrl: string }) {
  const params = useSearchParams();
  return (
    <div className="mt-3">
      <Car3DViewer
        presets={jimnyPresets}
        carId="jimny"
        carName="Jimny"
        colors={colors}
        sourceUrl={sourceUrl}
        enableShare
        syncUrl
        sharePath="/tools/jimny-3d"
        initialPaintName={params.get("color") ?? undefined}
        initialParts={params.get("parts")?.split(",").map(id => id.trim())}
        initialEnvironment={params.get("env") === "studio" ? "studio" : undefined}
        hideTitle
      />
    </div>
  );
}
