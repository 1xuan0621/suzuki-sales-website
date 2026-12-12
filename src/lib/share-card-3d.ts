export interface ShareCard3DOptions {
  sourceCanvas: HTMLCanvasElement;
  carId: string;
  carName: string;
  paintName: string;
  paintHex: string;
  paintSecondaryHex?: string;
  accessoryLabels: string[];
  environmentLabel: string;
}

const FONT_STACK = '"PingFang TC", "Microsoft JhengHei", "Noto Sans TC", system-ui, sans-serif';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function downloadCar3DShareCard(options: ShareCard3DOptions): boolean {
  const {
    sourceCanvas,
    carId,
    carName,
    paintName,
    paintHex,
    paintSecondaryHex,
    accessoryLabels,
    environmentLabel,
  } = options;

  if (!sourceCanvas.width || !sourceCanvas.height) return false;

  const width = 1200;
  const height = 675;
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const ctx = out.getContext("2d");
  if (!ctx) return false;

  // Draw 3D canvas with aspect-ratio-preserving cover crop
  const srcRatio = sourceCanvas.width / sourceCanvas.height;
  const dstRatio = width / height;
  let sx = 0;
  let sy = 0;
  let sw = sourceCanvas.width;
  let sh = sourceCanvas.height;
  if (srcRatio > dstRatio) {
    sw = sourceCanvas.height * dstRatio;
    sx = (sourceCanvas.width - sw) / 2;
  } else {
    sh = sourceCanvas.width / dstRatio;
    sy = (sourceCanvas.height - sh) / 2;
  }
  ctx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, width, height);

  // Top-left pill badge
  const badgeText = `SUZUKI ${carName} 3D 線上配色 · ${environmentLabel}`;
  ctx.font = `700 22px ${FONT_STACK}`;
  const badgeMetrics = ctx.measureText(badgeText);
  const badgeW = Math.min(width - 64, badgeMetrics.width + 44);
  drawRoundedRect(ctx, 32, 28, badgeW, 46, 23);
  ctx.fillStyle = "rgba(18, 22, 20, 0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, 54, 51, badgeW - 44);

  // Bottom translucent info bar
  const barH = 116;
  const barY = height - barH;
  const grad = ctx.createLinearGradient(0, barY - 24, 0, height);
  grad.addColorStop(0, "rgba(18, 22, 20, 0)");
  grad.addColorStop(0.22, "rgba(18, 22, 20, 0.84)");
  grad.addColorStop(1, "rgba(18, 22, 20, 0.94)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, barY - 24, width, barH + 24);

  // Color swatch circle
  const cx = 56;
  const cy = barY + 42;
  const r = 18;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = paintHex;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (paintSecondaryHex) {
    ctx.fillStyle = paintSecondaryHex;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 0.85);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Paint name & accessories
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 28px ${FONT_STACK}`;
  ctx.textBaseline = "middle";
  ctx.fillText(paintName, 88, cy, 700);

  const accSummary = accessoryLabels.length > 0
    ? `已選配件：${accessoryLabels.join(" · ")}`
    : "原廠外觀設定";
  ctx.fillStyle = "rgba(235, 240, 237, 0.9)";
  ctx.font = `500 20px ${FONT_STACK}`;
  ctx.fillText(accSummary, 40, barY + 86, 760);

  // Right-aligned site credit
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 22px ${FONT_STACK}`;
  ctx.fillText("SUZUKI 汽車顧問 張鈺漣", width - 36, barY + 44);
  ctx.fillStyle = "rgba(220, 228, 224, 0.85)";
  ctx.font = `500 18px ${FONT_STACK}`;
  ctx.fillText("suzuki-taipei.com/tools/3d-showroom", width - 36, barY + 82);

  try {
    const dataUrl = out.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `suzuki-${carId}-3d.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  } catch {
    return false;
  }
}
