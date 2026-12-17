/**
 * 9:16 WhatsApp Status generators (pure Canvas 2D â€” zero html2canvas lag):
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
  const msgLines = wrapCanvasText(ctx, `â€œ${params.message}â€`, cardW - 128, 7);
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
    ctx.fillText(`I think it's ${cleanGuess}! ðŸ‘€`, width / 2, guessY + 102, guessW - 60);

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
    ctx.fillText("Still a Mystery... ðŸ¤«", width / 2, guessY + 102);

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
  ctx.fillText("â„ï¸  ðŸŽ„  ðŸŽ  â­  â„ï¸", width / 2, height - 168);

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
