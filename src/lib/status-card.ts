/**
 * 9:16 WhatsApp Status Card generator powered by html2canvas.
 * Strips Tailwind v4 stylesheets on the cloned document inside `onclone` so
 * html2canvas v1.4.1 never encounters unsupported `oklch()` / `lab()` functions;
 * offscreen card templates rely exclusively on inline hex/rgba styles & inline SVG.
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
      // Remove external/inline stylesheets that may contain Tailwind v4 oklch()/lab() colors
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

export function canShareFilesNatively(): boolean {
  if (
    typeof navigator === "undefined" ||
    typeof navigator.share !== "function" ||
    typeof navigator.canShare !== "function"
  ) {
    return false;
  }
  try {
    const probe = new File([new Uint8Array(1)], "probe.png", {
      type: "image/png",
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
  text: string;
}): Promise<"shared" | "cancelled" | "needs_gesture" | "unsupported"> {
  if (
    typeof navigator === "undefined" ||
    typeof navigator.share !== "function"
  ) {
    return "unsupported";
  }

  const file = new File([params.blob], params.filename, { type: "image/png" });
  const canShareFn =
    typeof navigator.canShare === "function"
      ? navigator.canShare.bind(navigator)
      : null;

  const fullPayload = {
    files: [file],
    title: params.title,
    text: params.text,
  };
  const fileOnlyPayload = { files: [file] };

  let payload: ShareData | null = null;
  if (canShareFn) {
    if (canShareFn(fullPayload)) {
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
    // Retry file-only if full payload failed on quirky Android/iOS WebViews
    if (payload === fullPayload && canShareFn?.(fileOnlyPayload)) {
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
  text: string;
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
  text: string;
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
