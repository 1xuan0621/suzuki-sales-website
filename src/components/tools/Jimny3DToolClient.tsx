"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Car3DViewer from "@/components/jimny3d/JimnyViewer";
import type { Car3DEnvironmentId } from "@/components/car3d/configurations";
import type { ColorOption } from "@/data/site";

interface JimnyPreset {
  id: string;
  label: string;
  color: string;
  parts: string[];
  env: Car3DEnvironmentId;
}

const jimnyPresets: JimnyPreset[] = [
  { id: "camp", label: "山系軍綠露營風", color: "軍綠", parts: ["rack", "steps", "ladder"], env: "urban" },
  { id: "pink", label: "櫻花粉客製風", color: "櫻花嫩粉", parts: ["pinkRims"], env: "studio" },
  { id: "black-lift", label: "黑化舉升越野風", color: "黑", parts: ["lift", "lights", "rack"], env: "urban" },
  { id: "ivory-stock", label: "經典米色原車", color: "米", parts: [], env: "urban" },
];

export default function Jimny3DToolClient({ colors, sourceUrl }: { colors: ColorOption[]; sourceUrl: string }) {
  const searchParams = useSearchParams();
  const initialColor = searchParams.get("color") || undefined;
  const initialParts = searchParams.get("parts")
    ? searchParams.get("parts")!.split(",").map((s) => s.trim()).filter(Boolean)
    : undefined;
  const rawEnv = searchParams.get("env");
  const initialEnv: Car3DEnvironmentId | undefined = rawEnv === "urban" || rawEnv === "studio" ? rawEnv : undefined;

  const [presetKey, setPresetKey] = useState(0);
  const [presetState, setPresetState] = useState<{
    color?: string;
    parts?: string[];
    env?: Car3DEnvironmentId;
  }>({ color: initialColor, parts: initialParts, env: initialEnv });

  function applyPreset(preset: JimnyPreset) {
    setPresetState({ color: preset.color, parts: preset.parts, env: preset.env });
    setPresetKey((prev) => prev + 1);
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-ink-muted">熱門改裝範本：</span>
        {jimnyPresets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset)}
            className="min-h-10 cursor-pointer rounded-full border border-stroke bg-surface px-3.5 py-1.5 text-xs font-bold text-ink-body shadow-card transition-colors hover:border-brand hover:text-brand"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <Car3DViewer
        key={presetKey}
        carId="jimny"
        carName="Jimny"
        colors={colors}
        sourceUrl={sourceUrl}
        enableShare
        syncUrl
        sharePath="/tools/jimny-3d"
        initialPaintName={presetState.color}
        initialParts={presetState.parts}
        initialEnvironment={presetState.env}
        hideTitle
      />
    </div>
  );
}
