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

export async function shareOrDownloadStatusCard(params: {
  blob: Blob;
  filename: string;
  title: string;
  text: string;
}): Promise<"shared" | "downloaded" | "cancelled"> {
  const { blob, filename, title, text } = params;
  const file = new File([blob], filename, { type: "image/png" });

  // Prefer native Web Share API with file attachment on mobile devices
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function"
  ) {
    try {
      const canShareFiles =
        typeof navigator.canShare === "function"
          ? navigator.canShare({ files: [file] })
          : false;

      if (canShareFiles) {
        await navigator.share({
          files: [file],
          title,
          text,
        });
        return "shared";
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return "cancelled";
      }
      // Fall back to direct image download
    }
  }

  // Fallback: trigger PNG download
  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return "downloaded";
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  }
}
