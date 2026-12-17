"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Delete } from "lucide-react";
import { cn } from "@/lib/utils";

interface PinInputSlotsProps {
  value: string;
  onChange: (next: string) => void;
  error?: boolean;
  showDigits?: boolean;
  disabled?: boolean;
  id?: string;
  label?: string;
  autoFocus?: boolean;
}

/**
 * Accessible 4-digit PIN visual slot input backed by a real transparent numeric input.
 */
export function PinInputSlots({
  value,
  onChange,
  error = false,
  showDigits = false,
  disabled = false,
  id = "santa-pin",
  label = "4-Digit PIN",
  autoFocus = false,
}: PinInputSlotsProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const digits = value.replace(/\D/g, "").slice(0, 4);

  return (
    <motion.div
      animate={error ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: 0.36 }}
      onClick={() => !disabled && inputRef.current?.focus()}
      className="relative"
    >
      <input
        ref={inputRef}
        id={id}
        type="tel"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="one-time-code"
        maxLength={4}
        value={digits}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label={label}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, "").slice(0, 4);
          onChange(next);
        }}
        className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
      />
      <div className="grid grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((idx) => {
          const char = digits[idx] ?? "";
          const isFilled = Boolean(char);
          const isActive = digits.length === idx;
          const isSlotFocused = isFocused && !disabled && isActive;

          return (
            <div
              key={idx}
              className={cn(
                "flex h-14 items-center justify-center rounded-2xl border bg-[#091128]/85 text-xl font-extrabold transition-all duration-150",
                error
                  ? "border-rose-400/80 shadow-[0_0_16px_rgba(251,113,133,0.35)]"
                  : isSlotFocused
                    ? "border-[#f4c430] bg-[#0e1a3a]/95 text-[#fde68a] ring-2 ring-[#f4c430]/35"
                    : isFilled
                      ? "border-[#f4c430]/75 text-[#fde68a] shadow-[0_0_16px_rgba(244,196,48,0.22)]"
                      : "border-white/15 text-slate-400"
              )}
            >
              {isFilled ? (
                showDigits ? (
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.14 }}
                  >
                    {char}
                  </motion.span>
                ) : (
                  <motion.span
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 24 }}
                    className="h-3.5 w-3.5 rounded-full bg-[#f4c430] shadow-[0_0_10px_#f4c430]"
                  />
                )
              ) : isSlotFocused ? (
                <span
                  aria-hidden="true"
                  className="h-6 w-0.5 animate-pulse rounded-full bg-[#f4c430]"
                />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-white/18" />
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

interface PinKeypadProps {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"];

export function PinKeypad({ value, onChange, disabled = false }: PinKeypadProps) {
  const handlePress = (key: string) => {
    if (disabled) return;
    if (key === "back") {
      onChange(value.slice(0, -1));
      return;
    }
    if (key && value.length < 4) {
      onChange(`${value}${key}`);
    }
  };

  return (
    <div className="mx-auto grid max-w-[264px] grid-cols-3 gap-2.5">
      {KEYS.map((key, idx) => {
        if (!key) return <div key={`empty-${idx}`} />;
        const isBack = key === "back";
        return (
          <motion.button
            key={key}
            type="button"
            disabled={disabled || (isBack && value.length === 0)}
            whileTap={{ scale: 0.92 }}
            onClick={() => handlePress(key)}
            aria-label={isBack ? "Delete digit" : `Digit ${key}`}
            className={cn(
              "flex h-13 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-lg font-bold text-white transition hover:bg-white/12 active:bg-[#f4c430]/20 disabled:opacity-35"
            )}
          >
            {isBack ? <Delete className="h-5 w-5 text-slate-300" /> : key}
          </motion.button>
        );
      })}
    </div>
  );
}
