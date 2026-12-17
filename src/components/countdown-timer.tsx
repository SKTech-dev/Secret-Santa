"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Sparkles } from "lucide-react";
import { REVEAL_TARGET_MS } from "@/lib/constants";
import { getCountdownParts, type CountdownParts } from "@/lib/utils";
import { cn } from "@/lib/utils";

function FlipDigit({ value, compact }: { value: string; compact?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center justify-center overflow-hidden tabular-nums",
        compact ? "h-5 w-[13px] text-[15px]" : "h-7 w-[17px] text-[22px]"
      )}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "75%", opacity: 0, rotateX: -55 }}
          animate={{ y: "0%", opacity: 1, rotateX: 0 }}
          exit={{ y: "-75%", opacity: 0, rotateX: 55 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="font-extrabold leading-none text-white"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function CountdownUnit({
  value,
  label,
  compact,
}: {
  value: number;
  label: string;
  compact?: boolean;
}) {
  const padded = String(value).padStart(value >= 100 ? 3 : 2, "0");

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-[#f4c430]/25 bg-[#0e1a3a]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md",
        compact ? "min-w-[54px] px-2 py-1.5" : "min-w-[66px] px-2.5 py-2"
      )}
    >
      <div className="flex items-center justify-center" style={{ perspective: 260 }}>
        {padded.split("").map((digit, idx) => (
          <FlipDigit key={`${label}-${idx}`} value={digit} compact={compact} />
        ))}
      </div>
      <span
        className={cn(
          "mt-0.5 font-semibold uppercase tracking-[0.14em] text-[#fde68a]/80",
          compact ? "text-[9px]" : "text-[10px]"
        )}
      >
        {label}
      </span>
    </div>
  );
}

interface CountdownTimerProps {
  compact?: boolean;
  forceUnlocked?: boolean;
  className?: string;
}

export function CountdownTimer({
  compact = false,
  forceUnlocked = false,
  className,
}: CountdownTimerProps) {
  const [parts, setParts] = useState<CountdownParts | null>(null);

  useEffect(() => {
    const update = () => {
      setParts(getCountdownParts(REVEAL_TARGET_MS, Date.now()));
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (forceUnlocked || parts?.isComplete) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.25)] backdrop-blur-md",
          className
        )}
      >
        <Sparkles className="h-3.5 w-3.5 text-[#f4c430]" />
        <span>
          {parts?.isComplete
            ? "It’s Christmas! Gifts are unlocked!"
            : "Dec 25 Preview Active — Gifts Unlocked!"}
        </span>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center gap-1.5", className)}>
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
        <Clock className="h-3 w-3 text-[#f4c430]" />
        <span>Unlocks Dec 24, 2026 • 11:59 PM (SLST)</span>
      </div>
      <div className="flex items-center justify-center gap-1.5 sm:gap-2">
        <CountdownUnit value={parts?.days ?? 0} label="Days" compact={compact} />
        <span className="text-base font-bold text-[#f4c430]/75">:</span>
        <CountdownUnit value={parts?.hours ?? 0} label="Hrs" compact={compact} />
        <span className="text-base font-bold text-[#f4c430]/75">:</span>
        <CountdownUnit value={parts?.minutes ?? 0} label="Min" compact={compact} />
        <span className="text-base font-bold text-[#f4c430]/75">:</span>
        <CountdownUnit value={parts?.seconds ?? 0} label="Sec" compact={compact} />
      </div>
    </div>
  );
}
