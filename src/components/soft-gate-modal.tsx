"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, ThumbsUp, X } from "lucide-react";
import { SKTECH_FACEBOOK_URL } from "@/lib/constants";
import { GiftIcon } from "./gift-icon";
import { Button } from "./ui/button";

interface SoftGateModalProps {
  open: boolean;
  onUnlock: (method: "facebook" | "skip") => void;
  onClose: () => void;
}

function SoftGateDialogContent({
  onUnlock,
  onClose,
}: {
  onUnlock: (method: "facebook" | "skip") => void;
  onClose: () => void;
}) {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const handleFollowClick = () => {
    window.open(SKTECH_FACEBOOK_URL, "_blank", "noopener,noreferrer");
    onUnlock("facebook");
  };

  const handleSkipClick = () => {
    if (countdown > 0) return;
    onUnlock("skip");
  };

  return (
    <motion.div
      initial={{ y: 80, opacity: 0, scale: 0.94 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: 60, opacity: 0, scale: 0.94 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className="glass-card relative z-10 w-full max-w-[404px] rounded-t-[32px] border-[#f4c430]/35 bg-[#0e1a3a]/96 px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-7 text-center sm:rounded-[32px]"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close modal"
        className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>

      <motion.div
        animate={{ rotate: [-6, 6, -6], y: [0, -4, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl border border-[#f4c430]/40 bg-[#f4c430]/12 shadow-[0_0_32px_rgba(244,196,48,0.28)]"
      >
        <GiftIcon type="gift" size={54} />
      </motion.div>

      <span className="inline-block rounded-full border border-[#f4c430]/35 bg-[#f4c430]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#fde68a]">
        One-Time Unlock
      </span>

      <h2
        id="soft-gate-title"
        className="mt-3 font-display text-2xl font-bold leading-snug text-white"
      >
        Ready to unwrap your secret gift?
      </h2>

      <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
        🎁 Support{" "}
        <span className="font-semibold text-[#fde68a]">S.K.Tech</span> by
        following us on Facebook to unlock your gifts!
      </p>

      <div className="mt-6 space-y-3">
        <Button
          type="button"
          variant="facebook"
          size="lg"
          onClick={handleFollowClick}
          className="w-full"
        >
          <ThumbsUp className="h-4 w-4" />
          Follow S.K.Tech on Facebook
          <ExternalLink className="h-3.5 w-3.5 opacity-80" />
        </Button>

        <button
          type="button"
          disabled={countdown > 0}
          onClick={handleSkipClick}
          className="inline-flex h-10 w-full items-center justify-center rounded-xl text-xs font-medium text-slate-300 underline decoration-white/25 underline-offset-4 transition hover:text-white disabled:cursor-not-allowed disabled:text-slate-500 disabled:no-underline"
        >
          {countdown > 0
            ? `Skip / Already following (${countdown}s)`
            : "Skip / Already following"}
        </button>
      </div>
    </motion.div>
  );
}

/**
 * One-time Soft Gate shown only on the FIRST locked gift tap in Reveal Mode.
 * Saves `sktech_fb_unlocked=true` via parent `onUnlock` so it never repeats.
 */
export function SoftGateModal({ open, onUnlock, onClose }: SoftGateModalProps) {
  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="soft-gate-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#040814]/80 backdrop-blur-md"
          />
          <SoftGateDialogContent onUnlock={onUnlock} onClose={onClose} />
        </div>
      ) : null}
    </AnimatePresence>
  );
}
