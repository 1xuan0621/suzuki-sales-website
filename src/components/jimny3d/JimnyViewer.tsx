"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createTranslate } from "@/lib/format-message";
import type { CarId, ColorOption } from "@/data/site";
import {
  car3DConfigs,
  defaultCarEnvironment,
  jimnyCustomPaint,
  maxZoomPercent,
  minZoomPercent,
  shortColorLabel,
  type Car3DAccessoryOption,
  type Car3DEnvironmentId,
  type Car3DPaintOption,
} from "@/components/car3d/configurations";
import { carPosters } from "../car3d/posters";
import { loadCarBuilder } from "../car3d/models";
import type { mountCarScene } from "./scene";
import { downloadCar3DShareCard } from "@/lib/share-card-3d";
import { siteUrl } from "@/data/content";
import styles from "./JimnyViewer.module.css";

type ViewerStatus = "idle" | "loading" | "ready" | "failed";
const emptyParts: ReadonlySet<string> = new Set();
const zoomSteps = [minZoomPercent, 60, 75, 80, 100, 120, 140, 160, 180, maxZoomPercent];

export interface Car3DViewerProps {
  carId: CarId;
  carName: string;
  colors: ColorOption[];
  sourceUrl: string;
  labels?: Record<string, string>;
  enableShare?: boolean;
  sharePath?: string;
  syncUrl?: boolean;
  initialPaintName?: string;
  initialParts?: string[];
  initialEnvironment?: Car3DEnvironmentId;
  hideTitle?: boolean;
}

export default function Car3DViewer({
  carId,
  carName,
  colors,
  sourceUrl,
  labels,
  enableShare = false,
  sharePath,
  syncUrl = false,
  initialPaintName,
  initialParts,
  initialEnvironment,
  hideTitle = false,
}: Car3DViewerProps) {
  const t = createTranslate(labels ?? {});
  const canvasLabel = t("{model} 3D 車身視角，可拖曳上下左右 360 度旋轉，滾輪或雙指縮放，支援方向鍵操作", { model: carName });
  const config = car3DConfigs[carId];
  const sectionId = `${carId}-3d`;
  const titleId = `${carId}-3d-title`;
  const fallbackOfficialPaint: Car3DPaintOption =
    colors.find((c) => c.name === config.defaultColorName) ?? colors[0];
  const resolvedInitialPaint: Car3DPaintOption = (() => {
    if (!initialPaintName) return fallbackOfficialPaint;
    if (carId === "jimny" && initialPaintName === jimnyCustomPaint.name) return jimnyCustomPaint;
    return colors.find((c) => c.name === initialPaintName) ?? fallbackOfficialPaint;
  })();
  const resolvedInitialParts: ReadonlySet<string> = (() => {
    if (!initialParts?.length) return emptyParts;
    const allowed = new Map(config.accessories.map((item) => [item.id, item]));
    const next = new Set<string>();
    for (const id of initialParts) {
      const acc = allowed.get(id);
      if (!acc) continue;
      if (acc.mount) {
        for (const other of config.accessories) {
          if (other.mount === acc.mount) next.delete(other.id);
        }
      }
      next.add(acc.id);
    }
    return next;
  })();
  const resolvedInitialEnv: Car3DEnvironmentId =
    initialEnvironment === "urban" || initialEnvironment === "studio"
      ? initialEnvironment
      : defaultCarEnvironment;

  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof mountCarScene> | null>(null);
  const [status, setStatus] = useState<ViewerStatus>("idle");
  const [attempt, setAttempt] = useState(0);
  const [paint, setPaint] = useState<Car3DPaintOption>(resolvedInitialPaint);
  const [parts, setParts] = useState<ReadonlySet<string>>(resolvedInitialParts);
  const [showStock, setShowStock] = useState(false);
  const [environmentId, setEnvironmentId] = useState<Car3DEnvironmentId>(resolvedInitialEnv);
  const [zoom, setZoom] = useState(1);
  const [panel, setPanel] = useState<"colors" | "parts">("colors");
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const ready = status === "ready";
  const modCount = parts.size + (paint.custom ? 1 : 0);
  const original = showStock || modCount === 0;
  const zoomPercent = Math.round(zoom * 100);
  const effectivePaint: Car3DPaintOption = original && paint.custom ? fallbackOfficialPaint : paint;

  function stepZoom(dir: -1 | 1) {
    const target = dir > 0
      ? zoomSteps.find((s) => s > zoomPercent) ?? maxZoomPercent
      : [...zoomSteps].reverse().find((s) => s < zoomPercent) ?? minZoomPercent;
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
          initialEnvironment: resolvedInitialEnv,
          capturePreview,
          onReady: () => {
            if (!cancelled) setStatus("ready");
          },
          onFailure: () => {
            if (!cancelled) setStatus("failed");
          },
          onZoom: setZoom,
        });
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
    if (ready) scene.current?.setEnvironment(environmentId);
  }, [ready, environmentId]);

  const activePartIds = original ? [] : [...parts];

  function buildShareQuery() {
    const params = new URLSearchParams();
    if (sharePath === "/tools/3d-showroom") params.set("car", carId);
    params.set("color", effectivePaint.name);
    if (activePartIds.length > 0) params.set("parts", activePartIds.join(","));
    if (environmentId !== defaultCarEnvironment) params.set("env", environmentId);
    return params.toString();
  }

  useEffect(() => {
    if (!syncUrl || typeof window === "undefined") return;
    const query = buildShareQuery();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}`;
    window.history.replaceState(window.history.state, "", nextUrl);
  }, [syncUrl, carId, effectivePaint.name, environmentId, original, parts]);

  async function handleCopyShareLink() {
    const targetPath = sharePath || (typeof window !== "undefined" ? window.location.pathname : `/cars/${carId}`);
    const query = buildShareQuery();
    const url = `${siteUrl}${targetPath}${query ? `?${query}` : ""}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }
      setShareFeedback("已複製配置連結");
    } catch {
      setShareFeedback("請手動複製網址列連結");
    }
    window.setTimeout(() => setShareFeedback(null), 2500);
  }

  function handleDownloadCard() {
    const snapshot = scene.current?.captureSnapshot();
    if (!snapshot) return;
    const accessoryLabels = config.accessories
      .filter((item) => !original && parts.has(item.id))
      .map((item) => item.label);
    const envLabel = config.environments.find((item) => item.id === environmentId)?.label ?? "";
    const ok = downloadCar3DShareCard({
      sourceCanvas: snapshot,
      carId,
      carName,
      paintName: effectivePaint.name,
      paintHex: effectivePaint.hex,
      paintSecondaryHex: effectivePaint.secondaryHex,
      accessoryLabels,
      environmentLabel: envLabel,
    });
    if (ok) {
      setShareFeedback("已下載配置圖卡");
      window.setTimeout(() => setShareFeedback(null), 2500);
    }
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
      scene.current?.setView(part.view);
    }
    setParts(next);
    setShowStock(false);
  }

  return (
    <section id={sectionId} aria-labelledby={titleId} className={styles.viewer}>
      <header className={styles.header}>
        <div className={styles.titleRow}>
          {hideTitle ? (
            <p id={titleId} className={styles.titleText}>{t("{model} 3D 線上賞車", { model: carName })}</p>
          ) : (
            <h2 id={titleId}>{t("{model} 3D 線上賞車", { model: carName })}</h2>
          )}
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
        <div className={styles.headerActions}>
          {enableShare && (
            <div className={styles.shareGroup}>
              <button type="button" className={styles.shareButton} onClick={handleCopyShareLink}>
                複製分享連結
              </button>
              <button type="button" className={styles.shareButton} disabled={!ready} onClick={handleDownloadCard}>
                下載配置圖卡
              </button>
              {shareFeedback && <span role="status" className={styles.shareFeedback}>{shareFeedback}</span>}
            </div>
          )}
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
        </div>
      </header>

      <div className={styles.columns}>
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

          {ready && modCount > 0 && (
            <div role="group" aria-label={t("原車與{modified}比較", { modified: t(config.compareModLabel) })} className={styles.compare}>
              <button type="button" aria-pressed={original} onClick={() => setShowStock(true)}>
                {t("原車")}
              </button>
              <button
                type="button"
                aria-label={t(config.compareModLabel)}
                aria-pressed={!original}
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

        <aside aria-label={t("{model} 外觀設定", { model: carName })} className={styles.settings} data-panel={panel}>
          <div className={styles.viewControls}>
            <div role="group" aria-label={t("模型縮放")} className={styles.zoomControls}>
              <button
                type="button"
                aria-label={t("縮小")}
                disabled={!ready || zoomPercent <= minZoomPercent}
                onClick={() => stepZoom(-1)}
              >
                −
              </button>
              <button
                type="button"
                aria-label={t("重設縮放")}
                title={t("重設縮放")}
                disabled={!ready}
                onClick={() => scene.current?.setZoom(1)}
              >
                {zoomPercent}%
              </button>
              <button
                type="button"
                aria-label={t("放大")}
                disabled={!ready || zoomPercent >= maxZoomPercent}
                onClick={() => stepZoom(1)}
              >
                +
              </button>
            </div>
            <button
              type="button"
              className={styles.resetButton}
              disabled={!ready}
              onClick={() => scene.current?.resetView()}
            >
              <span aria-hidden="true">↺</span>{t("重設視角")}
            </button>
          </div>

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
                  className={styles.chip}
                  style={{ background: jimnyCustomPaint.hex }}
                />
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
                    className={styles.partPill}
                    data-active={active}
                  >
                    <input
                      type="checkbox"
                      aria-label={t(part.label)}
                      checked={active}
                      disabled={!ready}
                      onChange={() => togglePart(part)}
                    />
                    <span className={styles.partLabel}>{t(part.label)}</span>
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
