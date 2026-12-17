/**
 * 9:16 WhatsApp Status generator:
 * - Animated snowing 9:16 video (MP4/WebM via Canvas + MediaRecorder, with PNG fallback)
 *   for the clean, link-free "Be My Secret Santa" Invite Status.
 * - html2canvas PNG renderer for Reveal Status Cards.
 */

export async function renderElementToPngBlob(
  element: HTMLElement
): Promise<Blob> {
  const html2canvas = (await import("html2canvas")).default;

  const canvas = await html2canvas(element, {
    backgroundColor: "#0b132b",
    scale: 2, // 540x960 -> crisp 1080x1920 Full HD 9:16 WhatsApp Status
    width: 540,
    height: 960,
    useCORS: true,
    allowTaint: false,
    logging: false,
    windowWidth: 540,
    windowHeight: 960,
    onclone: (clonedDoc, clonedEl) => {
      clonedDoc
        .querySelectorAll('style, link[rel="stylesheet"]')
        .forEach((node) => {
          node.parentNode?.removeChild(node);
        });

      const baseStyle = clonedDoc.createElement("style");
      baseStyle.textContent = `
        * { box-sizing: border-box; }
        html, body {
          margin: 0;
          padding: 0;
          background: #0b132b;
          color: #f8fafc;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
      `;
      clonedDoc.head.appendChild(baseStyle);

      clonedEl.style.position = "static";
      clonedEl.style.left = "0";
      clonedEl.style.top = "0";
      clonedEl.style.opacity = "1";
      clonedEl.style.visibility = "visible";
      clonedEl.style.transform = "none";
    },
  });

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to encode status card PNG"));
          return;
        }
        resolve(blob);
      },
      "image/png",
      0.98
    );
  });
}

export interface RenderedStatusMedia {
  blob: Blob;
  mimeType: string;
  extension: "mp4" | "webm" | "png";
  isVideo: boolean;
}

interface SnowParticle {
  x: number;
  y: number;
  r: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
  bokeh: boolean;
}

interface TwinkleStar {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  opacity: number
) {
  const innerR = outerR * 0.24;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = "#fde68a";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const radius = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function pickSupportedVideoMime(): {
  mimeType: string;
  extension: "mp4" | "webm";
} | null {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return null;
  }
  const candidates: Array<{ mimeType: string; extension: "mp4" | "webm" }> = [
    { mimeType: "video/mp4;codecs=avc1.42E01E", extension: "mp4" },
    { mimeType: "video/mp4;codecs=avc1", extension: "mp4" },
    { mimeType: "video/mp4", extension: "mp4" },
    { mimeType: "video/webm;codecs=vp9", extension: "webm" },
    { mimeType: "video/webm;codecs=vp8", extension: "webm" },
    { mimeType: "video/webm", extension: "webm" },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return null;
}

/**
 * Generates a clean 9:16 animated snowing Christmas tree status video (MP4/WebM)
 * with a glowing "Be My Secret Santa" pill button and zero links on the card.
 * Falls back to a matching 9:16 PNG if MediaRecorder isn't available.
 */
export async function renderAnimatedInviteStatus(options?: {
  ctaText?: string;
  footerText?: string;
  durationMs?: number;
  bgSrc?: string;
}): Promise<RenderedStatusMedia> {
  const width = 720;
  const height = 1280;
  const ctaText = options?.ctaText ?? "Be My Secret Santa";
  const footerText = options?.footerText ?? "Secret Santa by S.K.Tech";
  const durationMs = options?.durationMs ?? 4000;
  const bgSrc = options?.bgSrc ?? "/santa/images/status-tree-bg.png";

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }

  let bgImg: HTMLImageElement | null = null;
  try {
    bgImg = await loadImage(bgSrc);
  } catch {
    bgImg = null;
  }

  // Deterministic parallax snow particles for smooth falling snow
  const flakes: SnowParticle[] = Array.from({ length: 76 }, (_, i) => {
    const seed = (i * 9301 + 49297) % 233280;
    const rand1 = seed / 233280;
    const rand2 = ((seed * 7 + 131) % 233280) / 233280;
    const layer = i % 3;
    return {
      x: rand1 * width,
      y: rand2 * height,
      r: layer === 0 ? 1.8 + rand2 * 2 : layer === 1 ? 3.2 + rand1 * 2.5 : 6 + rand2 * 5,
      speedY: layer === 0 ? 48 + rand1 * 32 : layer === 1 ? 88 + rand2 * 45 : 125 + rand1 * 55,
      swayAmp: layer === 0 ? 10 : layer === 1 ? 18 : 26,
      swayFreq: 1.1 + rand2 * 1.4,
      phase: rand1 * Math.PI * 2,
      opacity: layer === 0 ? 0.35 + rand2 * 0.25 : layer === 1 ? 0.55 + rand1 * 0.25 : 0.22 + rand2 * 0.2,
      bokeh: layer === 2,
    };
  });

  const stars: TwinkleStar[] = [
    { x: 648, y: 112, size: 11, phase: 0.2, speed: 2.6 },
    { x: 618, y: 392, size: 13, phase: 1.4, speed: 2.1 },
    { x: 60, y: 465, size: 8, phase: 2.5, speed: 2.9 },
    { x: 140, y: 225, size: 9, phase: 0.9, speed: 2.3 },
    { x: 520, y: 240, size: 7, phase: 3.1, speed: 3.2 },
    { x: 105, y: 745, size: 9, phase: 1.9, speed: 2.4 },
    { x: 590, y: 730, size: 10, phase: 0.6, speed: 2.8 },
  ];

  const drawFrame = (elapsedSec: number) => {
    // 1. Deep starry midnight sky background + artwork
    const skyGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      40,
      width * 0.5,
      height * 0.5,
      height * 0.72
    );
    skyGrad.addColorStop(0, "#102145");
    skyGrad.addColorStop(0.55, "#09142b");
    skyGrad.addColorStop(1, "#050b18");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    if (bgImg) {
      // Aspect-fill (cover) the 9:16 canvas cleanly
      const imgRatio = bgImg.width / bgImg.height;
      const canvasRatio = width / height;
      let drawW = width;
      let drawH = height;
      let offsetX = 0;
      let offsetY = 0;
      if (imgRatio > canvasRatio) {
        drawH = height;
        drawW = height * imgRatio;
        offsetX = (width - drawW) / 2;
      } else {
        drawW = width;
        drawH = width / imgRatio;
        offsetY = (height - drawH) / 2;
      }
      ctx.drawImage(bgImg, offsetX, offsetY, drawW, drawH);
    }

    // 2. Gentle pulsing halo around top star area
    const starPulse = 0.5 + 0.5 * Math.sin(elapsedSec * 3.1);
    const haloGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.19,
      6,
      width * 0.5,
      height * 0.19,
      110
    );
    haloGrad.addColorStop(0, `rgba(254, 240, 138, ${0.18 + starPulse * 0.14})`);
    haloGrad.addColorStop(1, "rgba(244, 196, 48, 0)");
    ctx.fillStyle = haloGrad;
    ctx.fillRect(width * 0.5 - 120, height * 0.19 - 120, 240, 240);

    // 3. Twinkling golden 4-point sparkles
    for (const s of stars) {
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsedSec * s.speed + s.phase));
      drawFourPointStar(ctx, s.x, s.y, s.size * (0.85 + tw * 0.25), tw * 0.9);
    }

    // 4. Falling snow particles
    for (const f of flakes) {
      const py = (f.y + elapsedSec * f.speedY) % (height + 30) - 15;
      const px =
        (f.x + Math.sin(elapsedSec * f.swayFreq + f.phase) * f.swayAmp + width) %
        width;

      if (f.bokeh) {
        const g = ctx.createRadialGradient(px, py, 0, px, py, f.r);
        g.addColorStop(0, `rgba(255, 252, 245, ${f.opacity})`);
        g.addColorStop(1, "rgba(255, 252, 245, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, f.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255, 252, 245, ${f.opacity})`;
        ctx.beginPath();
        ctx.arc(px, py, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Bold glowing "Be My Secret Santa" pill button across lower-middle of tree
    const btnW = 436;
    const btnH = 88;
    const btnX = (width - btnW) / 2;
    const btnY = Math.round(height * 0.615);

    ctx.save();
    ctx.shadowColor = "rgba(244, 130, 48, 0.58)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 4;

    const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY + btnH);
    btnGrad.addColorStop(0, "#f5622c");
    btnGrad.addColorStop(0.52, "#dc2626");
    btnGrad.addColorStop(1, "#b91428");

    drawRoundedRectPath(ctx, btnX, btnY, btnW, btnH, btnH / 2);
    ctx.fillStyle = btnGrad;
    ctx.fill();

    // Crisp warm-gold border
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = "rgba(253, 230, 138, 0.88)";
    ctx.stroke();

    // Subtle top sheen
    ctx.save();
    drawRoundedRectPath(ctx, btnX + 3, btnY + 3, btnW - 6, btnH * 0.46, btnH / 2);
    ctx.clip();
    const sheenGrad = ctx.createLinearGradient(0, btnY, 0, btnY + btnH * 0.46);
    sheenGrad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
    sheenGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(btnX, btnY, btnW, btnH * 0.46);
    ctx.restore();

    // Centered button label
    ctx.fillStyle = "#ffffff";
    ctx.font =
      '700 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ctaText, width / 2, btnY + btnH / 2 + 1);
    ctx.restore();

    // 6. Clean minimal footer at very bottom (NO URL / link text)
    ctx.save();
    ctx.fillStyle = "rgba(203, 213, 225, 0.78)";
    ctx.font =
      '500 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(footerText, width / 2, height - 56);
    ctx.restore();
  };

  // Draw initial frame immediately
  drawFrame(0);

  const videoSpec = pickSupportedVideoMime();
  if (videoSpec && typeof canvas.captureStream === "function") {
    try {
      const stream = canvas.captureStream(30);
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream, {
        mimeType: videoSpec.mimeType,
        videoBitsPerSecond: 3_500_000,
      });

      const recordedBlob = await new Promise<Blob>((resolve, reject) => {
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        recorder.onerror = () => reject(new Error("Video recording failed"));
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: videoSpec.mimeType });
          if (blob.size < 1024) {
            reject(new Error("Empty video recording"));
            return;
          }
          resolve(blob);
        };

        recorder.start(250);
        const startTime = performance.now();

        const step = (now: number) => {
          const elapsedMs = now - startTime;
          drawFrame(elapsedMs / 1000);
          if (elapsedMs < durationMs) {
            requestAnimationFrame(step);
          } else {
            if (recorder.state !== "inactive") {
              recorder.stop();
            }
            stream.getTracks().forEach((t) => t.stop());
          }
        };

        requestAnimationFrame(step);
      });

      return {
        blob: recordedBlob,
        mimeType: videoSpec.mimeType,
        extension: videoSpec.extension,
        isVideo: true,
      };
    } catch {
      // Fall through cleanly to crisp PNG fallback
    }
  }

  // Fallback: static 9:16 PNG matching the exact same design
  drawFrame(0.5);
  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Failed to encode PNG"))),
      "image/png",
      0.96
    );
  });

  return {
    blob: pngBlob,
    mimeType: "image/png",
    extension: "png",
    isVideo: false,
  };
}

export function canShareFilesNatively(mimeType = "image/png"): boolean {
  if (
    typeof navigator === "undefined" ||
    typeof navigator.share !== "function" ||
    typeof navigator.canShare !== "function"
  ) {
    return false;
  }
  try {
    const ext = mimeType.includes("mp4")
      ? "mp4"
      : mimeType.includes("webm")
        ? "webm"
        : "png";
    const probe = new File([new Uint8Array(1)], `probe.${ext}`, {
      type: mimeType.split(";")[0] || "image/png",
    });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function downloadStatusCardBlob(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  }
}

async function tryNativeFileShare(params: {
  blob: Blob;
  filename: string;
  title: string;
  text?: string;
}): Promise<"shared" | "cancelled" | "needs_gesture" | "unsupported"> {
  if (
    typeof navigator === "undefined" ||
    typeof navigator.share !== "function"
  ) {
    return "unsupported";
  }

  const cleanType = (params.blob.type || "image/png").split(";")[0];
  const file = new File([params.blob], params.filename, { type: cleanType });
  const canShareFn =
    typeof navigator.canShare === "function"
      ? navigator.canShare.bind(navigator)
      : null;

  const fileOnlyPayload: ShareData = { files: [file] };
  const fullPayload: ShareData = params.text
    ? { files: [file], title: params.title, text: params.text }
    : fileOnlyPayload;

  let payload: ShareData | null = null;
  if (canShareFn) {
    if (params.text && canShareFn(fullPayload)) {
      payload = fullPayload;
    } else if (canShareFn(fileOnlyPayload)) {
      payload = fileOnlyPayload;
    }
  }

  if (!payload) {
    return "unsupported";
  }

  try {
    await navigator.share(payload);
    return "shared";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return "cancelled";
    }
    if (err instanceof DOMException && err.name === "NotAllowedError") {
      return "needs_gesture";
    }
    if (payload !== fileOnlyPayload && canShareFn?.(fileOnlyPayload)) {
      try {
        await navigator.share(fileOnlyPayload);
        return "shared";
      } catch (retryErr) {
        if (retryErr instanceof DOMException && retryErr.name === "AbortError") {
          return "cancelled";
        }
        if (
          retryErr instanceof DOMException &&
          retryErr.name === "NotAllowedError"
        ) {
          return "needs_gesture";
        }
      }
    }
    return "unsupported";
  }
}

/**
 * Call directly inside a fresh click handler (zero async work beforehand)
 * so iOS Safari and Android Chrome never reject with NotAllowedError.
 */
export async function shareCachedStatusFile(params: {
  blob: Blob;
  filename: string;
  title: string;
  text?: string;
}): Promise<"shared" | "cancelled" | "unsupported"> {
  const result = await tryNativeFileShare(params);
  if (result === "shared" || result === "cancelled") {
    return result;
  }
  return "unsupported";
}

export async function shareOrDownloadStatusCard(params: {
  blob: Blob;
  filename: string;
  title: string;
  text?: string;
}): Promise<"shared" | "downloaded" | "cancelled" | "needs_gesture"> {
  const nativeResult = await tryNativeFileShare(params);
  if (
    nativeResult === "shared" ||
    nativeResult === "cancelled" ||
    nativeResult === "needs_gesture"
  ) {
    return nativeResult;
  }

  downloadStatusCardBlob(params.blob, params.filename);
  return "downloaded";
}
