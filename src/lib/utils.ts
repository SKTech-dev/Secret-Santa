import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  BASE_PATH,
  PUBLIC_SHARE_BASE,
  PUBLIC_SHARE_DISPLAY,
} from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function withBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized.startsWith(`${BASE_PATH}/`) || normalized === BASE_PATH) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}

export function getPublicShareBase(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (configured) {
    return configured.endsWith(BASE_PATH) ? configured : `${configured}${BASE_PATH}`;
  }
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${BASE_PATH}`;
  }
  return PUBLIC_SHARE_BASE;
}

export function getPublicShareUrl(username: string): string {
  return `${getPublicShareBase()}/${encodeURIComponent(username)}`;
}

export function getPublicShareDisplay(username: string): string {
  return `${PUBLIC_SHARE_DISPLAY}/${username}`;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}

export function getCountdownParts(
  targetMs: number,
  nowMs: number
): CountdownParts {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isComplete: false };
}

export function formatColomboDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-LK", {
      timeZone: "Asia/Colombo",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "Dec 2026";
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function fireFestiveConfetti(options?: {
  x?: number;
  y?: number;
  particleCount?: number;
  spread?: number;
}) {
  if (typeof window === "undefined") return;
  const prefersReduced = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (prefersReduced) return;

  try {
    const confetti = (await import("canvas-confetti")).default;
    const colors = ["#f4c430", "#fde68a", "#c1121f", "#e63946", "#10b981", "#ffffff"];
    confetti({
      particleCount: options?.particleCount ?? 70,
      spread: options?.spread ?? 72,
      startVelocity: 36,
      gravity: 0.9,
      scalar: 0.95,
      ticks: 180,
      origin: {
        x: options?.x ?? 0.5,
        y: options?.y ?? 0.52,
      },
      colors,
      disableForReducedMotion: true,
    });
  } catch {
    // Ignore confetti failure in restricted environments
  }
}

export function pluralize(count: number, singular: string, plural?: string) {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}
