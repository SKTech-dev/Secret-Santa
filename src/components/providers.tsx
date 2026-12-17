"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  CheckCircle2,
  Download,
  Info,
  Share,
  Sparkles,
  X,
  AlertCircle,
} from "lucide-react";

type ToastTone = "success" | "info" | "error" | "gold";

interface ToastItem {
  id: number;
  message: string;
  description?: string;
  tone: ToastTone;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface ToastContextValue {
  showToast: (
    message: string,
    options?: { description?: string; tone?: ToastTone; durationMs?: number }
  ) => void;
}

interface PwaContextValue {
  triggerInstallPrompt: () => void;
  promptInstallDirect: () => Promise<void>;
  isStandalone: boolean;
  canPromptNative: boolean;
  isIosSafari: boolean;
}

const ToastContext = createContext<ToastContextValue | null>(null);
const PwaContext = createContext<PwaContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within AppProviders");
  }
  return ctx;
}

export function usePwaInstall() {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error("usePwaInstall must be used within AppProviders");
  }
  return ctx;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);

  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [installBannerOpen, setInstallBannerOpen] = useState(false);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (
      message: string,
      options?: { description?: string; tone?: ToastTone; durationMs?: number }
    ) => {
      const id = nextIdRef.current++;
      const tone = options?.tone ?? "info";
      const durationMs = options?.durationMs ?? 3600;
      // Keep only the single newest toast visible so mobile viewports stay uncluttered
      setToasts([{ id, message, description: options?.description, tone }]);
      window.setTimeout(() => dismissToast(id), durationMs);
    },
    [dismissToast]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const rafId = window.requestAnimationFrame(() => {
      const standaloneMatch =
        window.matchMedia?.("(display-mode: standalone)").matches ||
        Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
      setIsStandalone(standaloneMatch);

      const ua = window.navigator.userAgent || "";
      const isIos = /iPad|iPhone|iPod/.test(ua);
      const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
      setIsIosSafari(isIos && isSafari);
    });

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setInstallBannerOpen(false);
      showToast("Secret Santa installed!", {
        description: "Open it anytime from your Home Screen.",
        tone: "success",
      });
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, [showToast]);

  const triggerInstallPrompt = useCallback(() => {
    if (isStandalone) return;
    setInstallBannerOpen(true);
  }, [isStandalone]);

  const promptInstallDirect = useCallback(async () => {
    if (isStandalone) return;
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        setDeferredPrompt(null);
        setInstallBannerOpen(false);
        if (choice.outcome === "accepted") {
          showToast("Adding Secret Santa to your Home Screen!", {
            tone: "gold",
          });
        }
      } catch {
        setInstallBannerOpen(true);
      }
      return;
    }
    setInstallBannerOpen(true);
  }, [deferredPrompt, isStandalone, showToast]);

  const handleInstallClick = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setInstallBannerOpen(false);
      if (choice.outcome === "accepted") {
        showToast("Adding Secret Santa to your Home Screen!", {
          tone: "gold",
        });
      }
      return;
    }

    // Fallback instructions when beforeinstallprompt hasn't fired (e.g., iOS Safari or desktop)
    showToast(
      isIosSafari
        ? "Tap Share → Add to Home Screen"
        : "Use your browser menu → Add to Home Screen",
      {
        description: "Launch straight back to your Christmas tree anytime.",
        tone: "gold",
        durationMs: 4800,
      }
    );
    setInstallBannerOpen(false);
  }, [deferredPrompt, isIosSafari, showToast]);

  return (
    <MotionConfig reducedMotion="user">
      <ToastContext.Provider value={{ showToast }}>
        <PwaContext.Provider
          value={{
            triggerInstallPrompt,
            promptInstallDirect,
            isStandalone,
            canPromptNative: Boolean(deferredPrompt),
            isIosSafari,
          }}
        >
          {children}

          {/* Floating notification toasts */}
          <div
            aria-live="polite"
            className="pointer-events-none fixed inset-x-0 top-3 z-[80] mx-auto flex max-w-[420px] flex-col gap-2 px-4"
          >
            <AnimatePresence initial={false}>
              {toasts.map((toast) => {
                const Icon =
                  toast.tone === "success"
                    ? CheckCircle2
                    : toast.tone === "error"
                      ? AlertCircle
                      : toast.tone === "gold"
                        ? Sparkles
                        : Info;
                const accentClass =
                  toast.tone === "success"
                    ? "border-emerald-400/40 text-emerald-300"
                    : toast.tone === "error"
                      ? "border-rose-400/45 text-rose-300"
                      : toast.tone === "gold"
                        ? "border-[#f4c430]/50 text-[#f4c430]"
                        : "border-white/20 text-sky-300";

                return (
                  <motion.div
                    key={toast.id}
                    layout
                    initial={{ opacity: 0, y: -18, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -14, scale: 0.94 }}
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border bg-[#0b142e]/96 px-3.5 py-3 shadow-[0_14px_36px_rgba(2,5,15,0.82)] backdrop-blur-xl ${accentClass}`}
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold leading-snug text-white">
                        {toast.message}
                      </p>
                      {toast.description ? (
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                          {toast.description}
                        </p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => dismissToast(toast.id)}
                      aria-label="Dismiss notification"
                      className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Sleek bottom PWA Install toast (triggered right after sharing a status card) */}
          <AnimatePresence>
            {installBannerOpen && !isStandalone ? (
              <motion.div
                initial={{ opacity: 0, y: 90 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 90 }}
                transition={{ type: "spring", stiffness: 360, damping: 30 }}
                className="fixed inset-x-0 bottom-4 z-[75] mx-auto max-w-[420px] px-4 pb-[env(safe-area-inset-bottom)]"
                role="dialog"
                aria-label="Install Secret Santa App"
              >
                <div className="flex items-center gap-3 rounded-2xl border border-[#f4c430]/55 bg-[#0c1633]/98 p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.88)] backdrop-blur-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/santa/icons/icon-192.png"
                    alt="Secret Santa icon"
                    className="h-11 w-11 shrink-0 rounded-xl border border-[#f4c430]/35 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-bold leading-tight text-white">
                      Install Secret Santa as an App
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-300">
                      {isIosSafari && !deferredPrompt ? (
                        <span className="inline-flex items-center gap-1">
                          Tap <Share className="inline h-3 w-3 text-[#f4c430]" /> Share → Add to Home Screen
                        </span>
                      ) : (
                        "Add to Home Screen to open straight to your tree."
                      )}
                    </p>
                  </div>
                  {deferredPrompt || !isIosSafari ? (
                    <button
                      type="button"
                      onClick={handleInstallClick}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-[#f4c430] to-[#fde68a] px-3 py-2 text-xs font-bold text-[#0b132b] shadow-sm transition hover:brightness-105 active:scale-95"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Install
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setInstallBannerOpen(false)}
                    aria-label="Close install prompt"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </PwaContext.Provider>
      </ToastContext.Provider>
    </MotionConfig>
  );
}
