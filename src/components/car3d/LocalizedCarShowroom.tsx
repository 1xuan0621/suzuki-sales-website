"use client";

import { useEffect, useState } from "react";
import type Car3DViewer from "../jimny3d/JimnyViewer";
import type { Car3DViewerProps } from "../jimny3d/JimnyViewer";

type Props = Car3DViewerProps & { openLabel: string; labels: Record<string, string> };
type ViewerState = "idle" | "loading" | "failed" | typeof Car3DViewer;

export default function LocalizedCarShowroom({ openLabel, ...props }: Props) {
  const anchor = `${props.carId}-3d`;
  const [Viewer, setViewer] = useState<ViewerState>("idle");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let mounted = true;
    const isRequested = () => window.location.hash === `#${anchor}`;

    function followAnchor() {
      if (!isRequested()) {
        setViewer("idle");
        return;
      }
      setViewer("loading");
      import("../jimny3d/JimnyViewer").then(
        ({ default: loaded }) => { if (mounted && isRequested()) setViewer(() => loaded); },
        () => { if (mounted && isRequested()) setViewer("failed"); },
      );
    }

    followAnchor();
    window.addEventListener("hashchange", followAnchor);
    return () => {
      mounted = false;
      window.removeEventListener("hashchange", followAnchor);
    };
  }, [anchor, attempt]);

  const loaded = typeof Viewer === "function";
  return <div id={loaded ? undefined : anchor} tabIndex={-1} className="scroll-mt-4">
    {loaded ? <Viewer {...props} /> : <div className="mt-6">
      {Viewer === "idle" ? <a href={`#${anchor}`} className="inline-flex min-h-11 items-center rounded-lg bg-[#29332f] px-4 py-2 text-sm font-bold text-white hover:bg-[#131e19] focus-visible:outline-2 focus-visible:outline-offset-2">
        {openLabel}
      </a> : <div role="status" className="text-sm font-semibold">
        {Viewer === "loading" ? props.labels["載入 3D 中…"] : <>
          {props.labels["3D 載入失敗"]}{" "}
          <button type="button" className="min-h-11 cursor-pointer text-[#b9000e] underline" onClick={() => setAttempt(value => value + 1)}>{props.labels["重試"]}</button>
        </>}
      </div>}
    </div>}
  </div>;
}
