"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { createTranslate } from "@/lib/format-message";
import type { CarId, ColorOption } from "@/data/site";
import {
  CAR_COLOR_CHANGED_EVENT,
  SELECT_CAR_COLOR_EVENT,
  type CarColorEventDetail,
} from "@/components/CarColorReference";
import {
  car3DConfigs,
  defaultCarEnvironment,
  jimnyCustomPaint,
  shortColorLabel,
  views,
  type Car3DAccessoryOption,
  type Car3DEnvironmentId,
  type Car3DPaintOption,
  type Car3DView,
} from "@/components/car3d/configurations";
import { carPosters } from "../car3d/posters";
import { loadCarBuilder } from "../car3d/models";
import type { mountCarScene } from "./scene";
import styles from "./JimnyViewer.module.css";

type ViewerStatus = "idle" | "loading" | "ready" | "failed";
const emptyParts: ReadonlySet<string> = new Set();
const zoomSteps = [75, 80, 100, 120, 140, 160, 180, 200];

export interface Car3DViewerProps {
  carId: CarId;
  carName: string;
  colors: ColorOption[];
  sourceUrl: string;
  labels?: Record<string, string>;
}

export default function Car3DViewer({ carId, carName, colors, sourceUrl, labels }: Car3DViewerProps) {
  const t = createTranslate(labels ?? {});
  const canvasLabel = t("{model} 3D 車身視角，可拖曳上下左右 360 度旋轉，滾輪或雙指縮放，支援方向鍵操作", { model: carName });
  const config = car3DConfigs[carId];
  const sectionId = `${carId}-3d`;
  const titleId = `${carId}-3d-title`;
  const fallbackOfficialPaint: Car3DPaintOption =
    colors.find((c) => c.name === config.defaultColorName) ?? colors[0];

  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof mountCarScene> | null>(null);
  const [status, setStatus] = useState<ViewerStatus>("idle");
  const [attempt, setAttempt] = useState(0);
  const [paint, setPaint] = useState<Car3DPaintOption>(fallbackOfficialPaint);
  const [parts, setParts] = useState<ReadonlySet<string>>(emptyParts);
  const [showStock, setShowStock] = useState(false);
  const [environmentId, setEnvironmentId] = useState<Car3DEnvironmentId>(defaultCarEnvironment);
  const [view, setView] = useState<Car3DView | null>("front");
  const [zoom, setZoom] = useState(1);
  const [panel, setPanel] = useState<"colors" | "parts">("colors");

  const ready = status === "ready";
  const modCount = parts.size + (paint.custom ? 1 : 0);
  const original = showStock || modCount === 0;
  const zoomPercent = Math.round(zoom * 100);
  const effectivePaint: Car3DPaintOption = original && paint.custom ? fallbackOfficialPaint : paint;

  function stepZoom(dir: -1 | 1) {
    const target = dir > 0
      ? zoomSteps.find((s) => s > zoomPercent) ?? 200
      : [...zoomSteps].reverse().find((s) => s < zoomPercent) ?? 75;
    scene.current?.setZoom(target / 100);
  }

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let cancelled = false;
    let started = false;
    const capturePreview = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("preview3d");

    async function start() {
      if (started || cancelled || !element) return;
      started = true;
      setStatus("loading");
      try {
        const [{ mountCarScene }, createModel] = await Promise.all([import("./scene"), loadCarBuilder(carId)]);
        if (cancelled) return;
        scene.current = mountCarScene(element, {
          carId,
          canvasLabel,
          createModel,
          initialEnvironment: defaultCarEnvironment,
          capturePreview,
          onReady: () => {
            if (!cancelled) setStatus("ready");
          },
          onFailure: () => {
            if (!cancelled) setStatus("failed");
          },
          onOrbit: () => setView(null),
          onReset: () => setView("front"),
          onZoom: setZoom,
        });
        setView("front");
        setZoom(1);
      } catch {
        if (!cancelled) setStatus("failed");
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        void start();
      }
    });
    if (attempt > 0 || capturePreview) void start();
    else observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [attempt, carId, canvasLabel]);

  useEffect(() => {
    if (ready) {
      scene.current?.setConfiguration(effectivePaint, original ? emptyParts : parts);
    }
  }, [ready, effectivePaint, original, parts]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent<CarColorEventDetail>(CAR_COLOR_CHANGED_EVENT, {
        detail: { carId, colorName: effectivePaint.name },
      }),
    );
  }, [carId, effectivePaint.name]);

  const selectReferenceColor = useEffectEvent((detail?: CarColorEventDetail) => {
    if (detail?.carId !== carId) return;
    const match = colors.find(color => color.name === detail.colorName);
    if (match) {
      selectPaint(match);
      setPanel("colors");
    }
  });

  useEffect(() => {
    const onSelectColor = (event: Event) => selectReferenceColor((event as CustomEvent<CarColorEventDetail>).detail);
    window.addEventListener(SELECT_CAR_COLOR_EVENT, onSelectColor);
    return () => window.removeEventListener(SELECT_CAR_COLOR_EVENT, onSelectColor);
  }, []);

  useEffect(() => {
    if (ready) scene.current?.setEnvironment(environmentId);
  }, [ready, environmentId]);

  function chooseView(next: Car3DView) {
    setView(next);
    scene.current?.setView(next);
  }

  function resetAllView() {
    setView("front");
    scene.current?.resetView();
  }

  function selectPaint(next: Car3DPaintOption) {
    const prevDefaultAcc = paint.defaultAccessoryId;
    setPaint(next);
    setShowStock(false);
    if (next.defaultAccessoryId) {
      const updated = new Set(parts);
      updated.add(next.defaultAccessoryId);
      setParts(updated);
    } else if (prevDefaultAcc && parts.has(prevDefaultAcc)) {
      const updated = new Set(parts);
      updated.delete(prevDefaultAcc);
      setParts(updated);
    }
  }

  function togglePart(part: Car3DAccessoryOption) {
    const next = new Set(parts);
    if (!showStock && next.has(part.id)) {
      next.delete(part.id);
    } else {
      if (part.mount) {
        for (const other of config.accessories) {
          if (other.mount === part.mount) next.delete(other.id);
        }
      }
      next.add(part.id);
      chooseView(part.view);
    }
    setParts(next);
    setShowStock(false);
  }

  return (
    <section id={sectionId} aria-labelledby={titleId} className={styles.viewer}>
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <h2 id={titleId}>{t("{model} 3D 線上賞車", { model: carName })}</h2>
          <span className={`${styles.activePaintPill} ${effectivePaint.custom ? styles.activePaintPillCustom : ""}`}>
            <i
              aria-hidden="true"
              style={{
                background: effectivePaint.secondaryHex
                  ? `linear-gradient(180deg, ${effectivePaint.secondaryHex} 40%, ${effectivePaint.hex} 40%)`
                  : effectivePaint.hex,
              }}
            />
            <span>{t(effectivePaint.name)}</span>
          </span>
        </div>
        <div role="group" aria-label={t("賞車場景")} className={styles.envPills}>
          {config.environments.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={!ready}
              aria-pressed={environmentId === item.id}
              onClick={() => setEnvironmentId(item.id)}
            >
              {t(item.label)}
            </button>
          ))}
        </div>
      </header>

      <div className={styles.columns}>
        <div className={styles.preview}>
          <div className={styles.stage}>
            {!ready && (
              <Image
                src={carPosters[carId]}
                alt={t("{model} 原車 3D 外觀預覽", { model: carName })}
                fill
                sizes="(max-width: 860px) 92vw, 760px"
                className={styles.poster}
              />
            )}
            <div ref={host} className={styles.surface} />

            {ready && (
              <div role="group" aria-label={t("原車與{modified}比較", { modified: t(config.compareModLabel) })} className={styles.compare}>
                <button type="button" aria-pressed={original} onClick={() => setShowStock(true)}>
                  {t("原車")}
                </button>
                <button
                  type="button"
                  aria-label={t(config.compareModLabel)}
                  aria-pressed={!original}
                  disabled={!modCount}
                  onClick={() => setShowStock(false)}
                >
                  {t(config.compareModLabel)} <span>{modCount}</span>
                </button>
              </div>
            )}

            {!ready && (
              <div className={styles.loadStatus} role="status">
                {status === "failed" ? (
                  <>
                    {t("3D 載入失敗")}
                    <button type="button" onClick={() => setAttempt((value) => value + 1)}>
                      {t("重試")}
                    </button>
                  </>
                ) : (
                  t("載入 3D 中…")
                )}
              </div>
            )}
          </div>

          <div className={styles.dock}>
            <div role="group" aria-label={t("模型視角")} className={styles.dockGroup}>
              {views.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!ready}
                  aria-pressed={view === item.id}
                  onClick={() => chooseView(item.id)}
                >
                  {t(item.label)}
                </button>
              ))}
            </div>

            <div className={styles.dockRight}>
              <div role="group" aria-label={t("模型縮放")} className={styles.controlCluster}>
                <button
                  type="button"
                  aria-label={t("縮小")}
                  disabled={!ready || zoomPercent <= 75}
                  onClick={() => stepZoom(-1)}
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label={t("重設縮放")}
                  disabled={!ready}
                  onClick={() => scene.current?.setZoom(1)}
                >
                  {zoomPercent}%
                </button>
                <button
                  type="button"
                  aria-label={t("放大")}
                  disabled={!ready || zoomPercent >= 200}
                  onClick={() => stepZoom(1)}
                >
                  ＋
                </button>
              </div>

              <button
                type="button"
                className={styles.resetButton}
                disabled={!ready}
                onClick={resetAllView}
              >
                {t("重設")}
              </button>
            </div>
          </div>
        </div>

        <aside aria-label={t("{model} 外觀設定", { model: carName })} className={styles.settings} data-panel={panel}>
          <div role="group" aria-label={t("設定項目")} className={styles.mobileTabs}>
            <button
              type="button"
              aria-label={t("車色選擇")}
              aria-pressed={panel === "colors"}
              onClick={() => setPanel("colors")}
            >
              {t("車身顏色")}
            </button>
            <button
              type="button"
              aria-label={t("配件選擇")}
              aria-pressed={panel === "parts"}
              onClick={() => setPanel("parts")}
            >
              {t(config.accessoriesTitle)}{parts.size > 0 ? ` (${parts.size})` : ""}
            </button>
          </div>

          <div role="group" aria-label={t("車身顏色")} className={styles.colorSection}>
            <div className={styles.settingTitle}>
              <h3>{t("車身顏色")}</h3>
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className={styles.sourceLink}>
                {t("官方車色")} ↗
              </a>
            </div>

            <div className={styles.swatches}>
              {colors.map((color) => {
                const selected = effectivePaint.name === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    disabled={!ready}
                    aria-label={t(color.name)}
                    aria-pressed={selected}
                    onClick={() => selectPaint(color)}
                  >
                    <span
                      aria-hidden="true"
                      className={styles.chip}
                      style={{
                        background: color.secondaryHex
                          ? `linear-gradient(180deg, ${color.secondaryHex} 38%, ${color.hex} 38%)`
                          : color.hex,
                      }}
                    />
                    <span className={styles.chipName}>{t(shortColorLabel(color.name))}</span>
                  </button>
                );
              })}
            </div>

            {carId === "jimny" && (
              <button
                type="button"
                disabled={!ready}
                aria-label={t("{color}特製", { color: t(jimnyCustomPaint.name) })}
                aria-pressed={effectivePaint.custom === true}
                className={styles.customColorPill}
                onClick={() => selectPaint(jimnyCustomPaint)}
              >
                <span
                  aria-hidden="true"
                  className={styles.customChip}
                  style={{ background: `radial-gradient(circle at 32% 28%, #ffe3ee, ${jimnyCustomPaint.hex} 68%, #e48cab)` }}
                >
                  ♥
                </span>
                <strong>{t(jimnyCustomPaint.name)}</strong>
                <span className={styles.customTag}>{t("特製")}</span>
              </button>
            )}
          </div>

          <div className={styles.partsSection}>
            <div className={styles.settingTitle}>
              <h3>{t(config.accessoriesTitle)}</h3>
              {parts.size > 0 && (
                <button
                  type="button"
                  disabled={!ready}
                  className={styles.clearButton}
                  onClick={() => {
                    setParts(emptyParts);
                    setShowStock(false);
                  }}
                >
                  {t("清除")}
                </button>
              )}
            </div>

            <div className={styles.partGrid}>
              {config.accessories.map((part) => {
                const active = !original && parts.has(part.id);
                return (
                  <label
                    key={part.id}
                    className={`${styles.partPill} ${part.custom ? styles.partPillCustom : ""}`}
                    data-active={active}
                  >
                    <input
                      type="checkbox"
                      aria-label={t(part.label)}
                      checked={active}
                      disabled={!ready}
                      onChange={() => togglePart(part)}
                    />
                    <span className={styles.partLabel}>
                      {part.custom && <em className={styles.heartIcon} aria-hidden="true">♥</em>}
                      {t(part.label)}
                    </span>
                    <span className={styles.switchTrack} aria-hidden="true">
                      <span className={styles.switchThumb} />
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
