/**
 * 9:16 WhatsApp Status generators (pure Canvas 2D — zero html2canvas lag):
 * - Animated snowing 9:16 video (MP4/WebM with PNG fallback) for Invite Status.
 * - Instant (~25ms) Full HD 1080x1920 PNG renderer for Reveal Status so
 *   navigator.share() stays inside the user gesture with no second popup.
 */

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Break overly long single words cleanly
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = "";
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
    if (lines.length >= maxLines) break;
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

/**
 * Renders a rich, link-free 9:16 (1080x1920) Gift Reveal Status PNG on Canvas 2D.
 * Completes in ~25ms so mobile navigator.share() opens directly on the first tap.
 */
export async function renderRevealStatusPng(params: {
  displayName: string;
  giftLabel: string;
  giftEmoji: string;
  message: string;
  clue?: string | null;
  guessedSender: string;
}): Promise<Blob> {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }

  const cleanGuess = params.guessedSender.trim();
  const cleanClue = params.clue?.trim() || "";

  // 1. Deep starry Christmas night sky backdrop
  const skyGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.28,
    60,
    width * 0.5,
    height * 0.48,
    height * 0.78
  );
  skyGrad.addColorStop(0, "#173063");
  skyGrad.addColorStop(0.5, "#0b1633");
  skyGrad.addColorStop(1, "#050a18");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);

  // Warm ambient golden-crimson radial aura behind center card
  const aura = ctx.createRadialGradient(
    width * 0.5,
    height * 0.47,
    40,
    width * 0.5,
    height * 0.47,
    560
  );
  aura.addColorStop(0, "rgba(244, 196, 48, 0.22)");
  aura.addColorStop(0.45, "rgba(193, 18, 31, 0.14)");
  aura.addColorStop(1, "rgba(11, 22, 51, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  // 2. Delicate double golden frame border
  ctx.save();
  drawRoundedRectPath(ctx, 36, 36, width - 72, height - 72, 56);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(244, 196, 48, 0.34)";
  ctx.stroke();
  drawRoundedRectPath(ctx, 52, 52, width - 104, height - 104, 46);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(253, 230, 138, 0.14)";
  ctx.stroke();
  ctx.restore();

  // 3. Soft bokeh snow & 4-point golden starlight flecks
  const bokehDots = [
    { x: 110, y: 175, r: 9, o: 0.45, gold: true },
    { x: 945, y: 215, r: 12, o: 0.48, gold: false },
    { x: 168, y: 410, r: 7, o: 0.35, gold: false },
    { x: 910, y: 470, r: 8, o: 0.4, gold: true },
    { x: 96, y: 920, r: 10, o: 0.3, gold: false },
    { x: 985, y: 990, r: 11, o: 0.35, gold: true },
    { x: 145, y: 1480, r: 9, o: 0.4, gold: true },
    { x: 935, y: 1520, r: 12, o: 0.42, gold: false },
    { x: 240, y: 1690, r: 7, o: 0.32, gold: false },
    { x: 840, y: 1680, r: 8, o: 0.35, gold: true },
  ];
  for (const d of bokehDots) {
    const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 2.2);
    const rgb = d.gold ? "253, 230, 138" : "255, 252, 245";
    g.addColorStop(0, `rgba(${rgb}, ${d.o})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  drawFourPointStar(ctx, 185, 270, 18, 0.72);
  drawFourPointStar(ctx, 895, 315, 20, 0.78);
  drawFourPointStar(ctx, 135, 1340, 15, 0.65);
  drawFourPointStar(ctx, 945, 1380, 17, 0.7);

  // 4. Top header badge + personalized title
  const badgeW = 430;
  const badgeH = 58;
  const badgeX = (width - badgeW) / 2;
  const badgeY = 148;
  drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 29);
  ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(52, 211, 153, 0.48)";
  ctx.stroke();

  ctx.fillStyle = "#a7f3d0";
  ctx.font =
    '700 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("UNWRAPPED SECRET GIFT", width / 2, badgeY + badgeH / 2 + 1);

  ctx.fillStyle = "#ffffff";
  ctx.font = '700 66px Georgia, "Times New Roman", serif';
  ctx.fillText(`Someone gifted ${params.displayName}`, width / 2, 286, width - 160);

  // 5. Center Frosted Reveal Card (auto-sized vertically to content)
  const cardX = 88;
  const cardW = width - 176;
  const msgFontSize = params.message.length > 150 ? 40 : params.message.length > 80 ? 48 : 56;
  ctx.font = `italic 600 ${msgFontSize}px Georgia, "Times New Roman", serif`;
  const msgLines = wrapCanvasText(ctx, `“${params.message}”`, cardW - 128, 7);
  const msgLineH = Math.round(msgFontSize * 1.42);
  const msgBlockH = msgLines.length * msgLineH;

  let clueLines: string[] = [];
  if (cleanClue) {
    ctx.font =
      '600 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    clueLines = wrapCanvasText(ctx, cleanClue, cardW - 180, 3);
  }
  const clueBoxH = cleanClue ? 78 + clueLines.length * 42 : 0;
  const guessBoxH = 178;

  const cardInnerH =
    190 + // icon + gift label
    msgBlockH +
    (cleanClue ? 42 + clueBoxH : 0) +
    48 +
    guessBoxH +
    64;
  const cardH = Math.max(780, Math.min(1260, cardInnerH));
  const cardY = Math.round((height - cardH) / 2 + 34);

  // Card shadow & glass body
  ctx.save();
  ctx.shadowColor = "rgba(3, 6, 18, 0.65)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 52);
  const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  cardGrad.addColorStop(0, "rgba(25, 44, 92, 0.92)");
  cardGrad.addColorStop(1, "rgba(13, 24, 54, 0.96)");
  ctx.fillStyle = cardGrad;
  ctx.fill();
  ctx.restore();

  drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 52);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(244, 196, 48, 0.45)";
  ctx.stroke();

  // Ornament emblem box
  const iconBoxSize = 148;
  const iconBoxX = (width - iconBoxSize) / 2;
  const iconBoxY = cardY + 56;
  drawRoundedRectPath(ctx, iconBoxX, iconBoxY, iconBoxSize, iconBoxSize, 38);
  ctx.fillStyle = "rgba(244, 196, 48, 0.14)";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(244, 196, 48, 0.45)";
  ctx.stroke();

  ctx.font =
    '76px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(params.giftEmoji, width / 2, iconBoxY + iconBoxSize / 2 + 4);

  // Gift label
  let cursorY = iconBoxY + iconBoxSize + 44;
  ctx.fillStyle = "#f4c430";
  ctx.font =
    '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(params.giftLabel.toUpperCase(), width / 2, cursorY);

  // Secret message lines
  cursorY += 66;
  ctx.fillStyle = "#f8fafc";
  ctx.font = `italic 600 ${msgFontSize}px Georgia, "Times New Roman", serif`;
  for (const line of msgLines) {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += msgLineH;
  }

  // Optional Clue box
  if (cleanClue) {
    cursorY += 24;
    const clueX = cardX + 52;
    const clueW = cardW - 104;
    drawRoundedRectPath(ctx, clueX, cursorY, clueW, clueBoxH, 28);
    ctx.fillStyle = "rgba(8, 16, 38, 0.72)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font =
      '700 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText("CLUE LEFT BEHIND", width / 2, cursorY + 34);

    ctx.fillStyle = "#fde68a";
    ctx.font =
      '600 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    let clueLineY = cursorY + 80;
    for (const line of clueLines) {
      ctx.fillText(line, width / 2, clueLineY);
      clueLineY += 42;
    }
    cursorY += clueBoxH;
  }

  // Guess banner (distinct, rich handling for guessed vs. unguessed)
  const guessX = cardX + 52;
  const guessW = cardW - 104;
  const guessY = cardY + cardH - guessBoxH - 52;

  ctx.save();
  drawRoundedRectPath(ctx, guessX, guessY, guessW, guessBoxH, 32);
  if (cleanGuess) {
    const gGrad = ctx.createLinearGradient(guessX, guessY, guessX + guessW, guessY + guessBoxH);
    gGrad.addColorStop(0, "#c1121f");
    gGrad.addColorStop(0.58, "#b91c1c");
    gGrad.addColorStop(1, "#d97706");
    ctx.fillStyle = gGrad;
    ctx.shadowColor = "rgba(193, 18, 31, 0.45)";
    ctx.shadowBlur = 32;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(253, 230, 138, 0.65)";
    ctx.stroke();

    ctx.fillStyle = "#fde68a";
    ctx.font =
      '700 23px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText("MY SECRET SANTA GUESS", width / 2, guessY + 42);

    ctx.fillStyle = "#ffffff";
    ctx.font =
      '800 46px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(`I think it's ${cleanGuess}! 👀`, width / 2, guessY + 102, guessW - 60);

    ctx.fillStyle = "rgba(254, 243, 199, 0.88)";
    ctx.font =
      '600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText("Am I right? Reply and confess!", width / 2, guessY + 148);
  } else {
    const mGrad = ctx.createLinearGradient(guessX, guessY, guessX + guessW, guessY + guessBoxH);
    mGrad.addColorStop(0, "rgba(15, 29, 66, 0.95)");
    mGrad.addColorStop(1, "rgba(28, 45, 92, 0.95)");
    ctx.fillStyle = mGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(244, 196, 48, 0.45)";
    ctx.stroke();

    ctx.fillStyle = "#f4c430";
    ctx.font =
      '700 23px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText("WHO SENT THIS?", width / 2, guessY + 42);

    ctx.fillStyle = "#ffffff";
    ctx.font =
      '800 46px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText("Still a Mystery... 🤫", width / 2, guessY + 102);

    ctx.fillStyle = "#cbd5e1";
    ctx.font =
      '600 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText("Reply if you were my Secret Santa!", width / 2, guessY + 148);
  }
  ctx.restore();

  // 6. Clean festive footer (NO URLs / NO clickable links)
  ctx.fillStyle = "rgba(253, 230, 138, 0.78)";
  ctx.font =
    '600 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText("❄️  🎄  🎁  ⭐  ❄️", width / 2, height - 168);

  ctx.fillStyle = "rgba(203, 213, 225, 0.78)";
  ctx.font =
    '600 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText("Secret Santa by S.K.Tech", width / 2, height - 102);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to encode reveal status PNG"));
          return;
        }
        resolve(blob);
      },
      "image/png",
      0.96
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
