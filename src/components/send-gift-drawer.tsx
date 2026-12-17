"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Gift as GiftLucide, Sparkles, X } from "lucide-react";
import { GIFT_OPTIONS, type GiftType } from "@/lib/constants";
import { GiftIcon } from "./gift-icon";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

interface SendGiftDrawerProps {
  open: boolean;
  recipientName: string;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    giftType: GiftType;
    message: string;
    clue: string;
  }) => Promise<void> | void;
}

const MAX_MESSAGE = 280;

export function SendGiftDrawer({
  open,
  recipientName,
  submitting,
  onClose,
  onSubmit,
}: SendGiftDrawerProps) {
  const [selectedType, setSelectedType] = useState<GiftType>("gift");
  const [message, setMessage] = useState("");
  const [clue, setClue] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        setError(null);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 2) {
      setError("Write a short secret message or Christmas wish first.");
      return;
    }
    setError(null);
    await onSubmit({
      giftType: selectedType,
      message: trimmed,
      clue: clue.trim(),
    });
    setMessage("");
    setClue("");
  };

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="send-gift-title"
        >
          {/* Blurred midnight backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => !submitting && onClose()}
            className="absolute inset-0 bg-[#040814]/75 backdrop-blur-md"
          />

          {/* Slide-up glass sheet */}
          <motion.div
            initial={{ y: "100%", opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.4 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="glass-card relative z-10 max-h-[92dvh] w-full max-w-[448px] overflow-y-auto rounded-t-[32px] border-b-0 bg-[#0d1836]/96 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 sm:rounded-[32px] sm:border-b"
          >
            {/* Drag handle bar */}
            <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-white/20" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#f4c430]">
                  <Sparkles className="h-3 w-3" />
                  100% Anonymous
                </p>
                <h2
                  id="send-gift-title"
                  className="mt-0.5 font-display text-2xl font-bold text-white"
                >
                  Gift for {recipientName}
                </h2>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                aria-label="Close gift modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/6 text-slate-300 transition hover:bg-white/12 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
              {/* 6-Ornament picker */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-200">
                  Choose a Virtual Gift / Ornament
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {GIFT_OPTIONS.map((option) => {
                    const isSelected = selectedType === option.type;
                    return (
                      <motion.button
                        key={option.type}
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        animate={
                          isSelected
                            ? { scale: [1, 1.1, 1.03] }
                            : { scale: 1 }
                        }
                        transition={{
                          type: "spring",
                          stiffness: 480,
                          damping: 20,
                        }}
                        onClick={() => setSelectedType(option.type)}
                        aria-pressed={isSelected}
                        className={cn(
                          "relative flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center transition-colors",
                          isSelected
                            ? "border-[#f4c430] bg-[#f4c430]/14 shadow-[0_0_20px_rgba(244,196,48,0.38)] ring-2 ring-[#f4c430]/55"
                            : "border-white/12 bg-white/5 hover:border-white/25 hover:bg-white/8"
                        )}
                      >
                        <GiftIcon type={option.type} size={36} />
                        <span
                          className={cn(
                            "text-[11px] font-semibold leading-tight",
                            isSelected ? "text-[#fde68a]" : "text-slate-200"
                          )}
                        >
                          {option.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Secret Message */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="secret-message"
                    className="text-xs font-semibold text-slate-200"
                  >
                    Secret Message / Christmas Wish
                  </label>
                  <span
                    className={cn(
                      "text-[11px] tabular-nums",
                      message.length > MAX_MESSAGE - 25
                        ? "text-[#f4c430]"
                        : "text-slate-400"
                    )}
                  >
                    {message.length}/{MAX_MESSAGE}
                  </span>
                </div>
                <textarea
                  id="secret-message"
                  rows={4}
                  maxLength={MAX_MESSAGE}
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={`Write a warm, funny, or secret wish for ${recipientName}... They won't see it until Dec 24 at 11:59 PM!`}
                  className="w-full resize-none rounded-2xl border border-white/15 bg-[#081026]/85 px-4 py-3 text-sm leading-relaxed text-white placeholder:text-slate-400/80 focus:border-[#f4c430] focus:outline-none focus:ring-2 focus:ring-[#f4c430]/30"
                />
              </div>

              {/* Optional Clue */}
              <div>
                <label
                  htmlFor="secret-clue"
                  className="mb-1.5 block text-xs font-semibold text-slate-200"
                >
                  Leave a Clue{" "}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="secret-clue"
                  type="text"
                  maxLength={100}
                  value={clue}
                  onChange={(e) => setClue(e.target.value)}
                  placeholder='e.g. "From someone in your batch" or "I owe you tea"'
                  className="h-12 w-full rounded-2xl border border-white/15 bg-[#081026]/85 px-4 text-sm text-white placeholder:text-slate-400/80 focus:border-[#f4c430] focus:outline-none focus:ring-2 focus:ring-[#f4c430]/30"
                />
              </div>

              {error ? (
                <p className="rounded-xl border border-rose-400/35 bg-rose-500/12 px-3 py-2 text-xs font-medium text-rose-200">
                  {error}
                </p>
              ) : null}

              <Button
                type="submit"
                variant="festive"
                size="lg"
                loading={submitting}
                className="w-full"
              >
                <GiftLucide className="h-4 w-4" />
                Send Secret Gift
              </Button>
            </form>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
