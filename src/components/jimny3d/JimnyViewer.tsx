"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ColorOption } from "@/data/site";
import {
  accessories,
  customColors,
  environments,
  views,
  type JimnyAccessoryId,
  type JimnyEnvironmentId,
  type JimnyPaintOption,
} from "./configuration";
import type { JimnyView, mountJimnyScene } from "./scene";
import styles from "./JimnyViewer.module.css";

type ViewerStatus = "idle" | "loading" | "ready" | "failed";
const stock: ReadonlySet<JimnyAccessoryId> = new Set();
const zoomSteps = [75, 80, 100, 120, 140, 160, 180, 200];

export default function JimnyViewer({ colors, sourceUrl }: { colors: ColorOption[]; sourceUrl: string }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof mountJimnyScene> | null>(null);
  const [status, setStatus] = useState<ViewerStatus>("idle");
  const [attempt, setAttempt] = useState(0);
  const [paint, setPaint] = useState<JimnyPaintOption>(() => colors.find((c) => c.name === "軍綠") ?? colors[0]);
  const [parts, setParts] = useState<ReadonlySet<JimnyAccessoryId>>(stock);
  const [showStock, setShowStock] = useState(false);
  const [environmentId, setEnvironmentId] = useState<JimnyEnvironmentId>("trail");
  const [view, setView] = useState<JimnyView | null>("front");
  const [zoom, setZoom] = useState(1);
  const [panel, setPanel] = useState<"colors" | "parts">("colors");

  const ready = status === "ready";
  const modCount = parts.size + (paint.custom ? 1 : 0);
  const original = showStock || modCount === 0;
  const zoomPercent = Math.round(zoom * 100);
  const fallbackOfficialPaint: JimnyPaintOption = colors.find((c) => c.name === "軍綠") ?? colors[0];
  const effectivePaint: JimnyPaintOption = original && paint.custom ? fallbackOfficialPaint : paint;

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

    async function start() {
      if (started || cancelled || !element) return;
      started = true;
      setStatus("loading");
      try {
        const { mountJimnyScene } = await import("./scene");
        if (cancelled) return;
        scene.current = mountJimnyScene(element, {
          onFailure: () => {
            if (!cancelled) setStatus("failed");
          },
          onOrbit: () => setView(null),
          onReset: () => setView("front"),
          onZoom: setZoom,
        });
        setView("front");
        setZoom(1);
        setStatus("ready");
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
    if (attempt > 0) void start();
    else observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [attempt]);

  useEffect(() => {
    if (ready) {
      scene.current?.setConfiguration(effectivePaint, original ? stock : parts);
    }
  }, [ready, effectivePaint, original, parts]);

  useEffect(() => {
    if (ready) scene.current?.setEnvironment(environmentId);
  }, [ready, environmentId]);

  function chooseView(next: JimnyView) {
    setView(next);
    scene.current?.setView(next);
  }

  function resetAllView() {
    setView("front");
    scene.current?.resetView();
  }

  function selectPaint(next: JimnyPaintOption) {
    const wasCustom = Boolean(paint.custom);
    setPaint(next);
    setShowStock(false);
    if (next.defaultHeartWheels) {
      const updated = new Set(parts);
      updated.add("heartWheels");
      setParts(updated);
    } else if (wasCustom && parts.has("heartWheels")) {
      const updated = new Set(parts);
      updated.delete("heartWheels");
      setParts(updated);
    }
  }

  function togglePart(part: (typeof accessories)[number]) {
    const next = new Set(parts);
    if (next.has(part.id)) {
      next.delete(part.id);
    } else {
      next.add(part.id);
      chooseView(part.view);
    }
    setParts(next);
    setShowStock(false);
  }

  return (
    <section id="jimny-3d" aria-labelledby="jimny-3d-title" className={styles.viewer}>
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <h2 id="jimny-3d-title">Jimny 3D 線上賞車</h2>
          <span className={`${styles.activePaintPill} ${effectivePaint.custom ? styles.activePaintPillCustom : ""}`}>
            <i
              aria-hidden="true"
              style={{
                background: effectivePaint.secondaryHex
                  ? `linear-gradient(180deg, ${effectivePaint.secondaryHex} 40%, ${effectivePaint.hex} 40%)`
                  : effectivePaint.hex,
              }}
            />
            <span>{effectivePaint.name}</span>
          </span>
        </div>
        <div role="group" aria-label="賞車場景" className={styles.envPills}>
          {environments.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={!ready}
              aria-pressed={environmentId === item.id}
              onClick={() => setEnvironmentId(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <div className={styles.columns}>
        <div className={styles.preview}>
          <div className={styles.stage}>
            {!ready && (
              <Image
                src="/images/jimny-3d.webp"
                alt="軍綠色 Jimny 原車外觀預覽"
                fill
                sizes="(max-width: 860px) 92vw, 760px"
                className={styles.poster}
              />
            )}
            <div ref={host} className={styles.surface} />

            {ready && (
              <div role="group" aria-label="原車與改裝版比較" className={styles.compare}>
                <button type="button" aria-pressed={original} onClick={() => setShowStock(true)}>
                  原車
                </button>
                <button
                  type="button"
                  aria-label="改裝版"
                  aria-pressed={!original}
                  disabled={!modCount}
                  onClick={() => setShowStock(false)}
                >
                  改裝版 <span>{modCount}</span>
                </button>
              </div>
            )}

            {!ready && (
              <div className={styles.loadStatus} role="status">
                {status === "failed" ? (
                  <>
                    3D 載入失敗
                    <button type="button" onClick={() => setAttempt((value) => value + 1)}>
                      重試
                    </button>
                  </>
                ) : (
                  "載入 3D 中…"
                )}
              </div>
            )}
          </div>

          <div className={styles.dock}>
            <div role="group" aria-label="模型視角" className={styles.dockGroup}>
              {views.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!ready}
                  aria-pressed={view === item.id}
                  onClick={() => chooseView(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className={styles.dockRight}>
              <div role="group" aria-label="模型縮放" className={styles.controlCluster}>
                <button
                  type="button"
                  aria-label="縮小"
                  disabled={!ready || zoomPercent <= 75}
                  onClick={() => stepZoom(-1)}
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label="重設縮放"
                  disabled={!ready}
                  onClick={() => scene.current?.setZoom(1)}
                >
                  {zoomPercent}%
                </button>
                <button
                  type="button"
                  aria-label="放大"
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
                重設
              </button>
            </div>
          </div>
        </div>

        <aside aria-label="Jimny 外觀設定" className={styles.settings} data-panel={panel}>
          <div role="group" aria-label="設定項目" className={styles.mobileTabs}>
            <button
              type="button"
              aria-label="車色選擇"
              aria-pressed={panel === "colors"}
              onClick={() => setPanel("colors")}
            >
              車身顏色
            </button>
            <button
              type="button"
              aria-label="配件選擇"
              aria-pressed={panel === "parts"}
              onClick={() => setPanel("parts")}
            >
              改裝配件{parts.size > 0 ? ` (${parts.size})` : ""}
            </button>
          </div>

          <div role="group" aria-label="車身顏色" className={styles.colorSection}>
            <div className={styles.settingTitle}>
              <h3>車身顏色</h3>
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className={styles.sourceLink}>
                官方車色 ↗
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
                    aria-label={color.name}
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
                    <span className={styles.chipName}>{color.name.replace("（雙色）", "")}</span>
                  </button>
                );
              })}
            </div>

            {customColors.map((color) => {
              const selected = effectivePaint.name === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  disabled={!ready}
                  aria-label={`${color.name}特製`}
                  aria-pressed={selected}
                  className={styles.customColorPill}
                  onClick={() => selectPaint(color)}
                >
                  <span
                    aria-hidden="true"
                    className={styles.customChip}
                    style={{ background: `radial-gradient(circle at 32% 28%, #ffe3ee, ${color.hex} 68%, #e48cab)` }}
                  >
                    ♥
                  </span>
                  <strong>{color.name}</strong>
                  <span className={styles.customTag}>特製</span>
                </button>
              );
            })}
          </div>

          <div className={styles.partsSection}>
            <div className={styles.settingTitle}>
              <h3>改裝配件</h3>
              {parts.size > 0 && (
                <button
                  type="button"
                  disabled={!ready}
                  className={styles.clearButton}
                  onClick={() => {
                    setParts(stock);
                    setShowStock(false);
                  }}
                >
                  清除
                </button>
              )}
            </div>

            <div className={styles.partGrid}>
              {accessories.map((part) => {
                const active = !original && parts.has(part.id);
                return (
                  <label
                    key={part.id}
                    className={`${styles.partPill} ${part.custom ? styles.partPillCustom : ""}`}
                    data-active={active}
                  >
                    <input
                      type="checkbox"
                      aria-label={part.label}
                      checked={active}
                      disabled={!ready}
                      onChange={() => togglePart(part)}
                    />
                    <span className={styles.partLabel}>
                      {part.custom && <em className={styles.heartIcon} aria-hidden="true">♥</em>}
                      {part.label}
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
