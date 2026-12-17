"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, HelpCircle, Share2, Sparkles, X } from "lucide-react";
import { GIFT_OPTION_MAP, type GiftType } from "@/lib/constants";
import type { Gift } from "@/lib/storage";
import { fireFestiveConfetti, formatColomboDate } from "@/lib/utils";
import { GiftIcon } from "./gift-icon";
import { Button } from "./ui/button";

interface UnwrapGiftModalProps {
  gift: Gift | null;
  playUnwrapAnimation: boolean;
  sharing: boolean;
  onClose: () => void;
  onSaveGuess: (giftId: string, guessedSender: string) => Promise<void>;
  onShareReveal: (gift: Gift, guessedSender: string) => Promise<void>;
}

function UnwrapGiftModalBody({
  gift,
  playUnwrapAnimation,
  sharing,
  onClose,
  onSaveGuess,
  onShareReveal,
}: {
  gift: Gift;
  playUnwrapAnimation: boolean;
  sharing: boolean;
  onClose: () => void;
  onSaveGuess: (giftId: string, guessedSender: string) => Promise<void>;
  onShareReveal: (gift: Gift, guessedSender: string) => Promise<void>;
}) {
  const [phase, setPhase] = useState<"unwrapping" | "revealed">(
    playUnwrapAnimation ? "unwrapping" : "revealed"
  );
  const [guess, setGuess] = useState(gift.guessedSender ?? "");
  const [savedIndicator, setSavedIndicator] = useState(false);

  useEffect(() => {
    if (!playUnwrapAnimation) return;
    const burstTimer = window.setTimeout(() => {
      void fireFestiveConfetti({
        x: 0.5,
        y: 0.45,
        particleCount: 85,
        spread: 86,
      });
    }, 280);
    const revealTimer = window.setTimeout(() => {
      setPhase("revealed");
    }, 780);
    return () => {
      window.clearTimeout(burstTimer);
      window.clearTimeout(revealTimer);
    };
  }, [playUnwrapAnimation]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleGuessCommit = async () => {
    const trimmed = guess.trim();
    if (trimmed === (gift.guessedSender ?? "")) return;
    await onSaveGuess(gift.id, trimmed);
    setSavedIndicator(true);
    window.setTimeout(() => setSavedIndicator(false), 1800);
  };

  const handleShareClick = async () => {
    const trimmed = guess.trim();
    if (trimmed !== (gift.guessedSender ?? "")) {
      // Save in the background so we don't expire mobile navigator.share's user gesture
      void onSaveGuess(gift.id, trimmed);
    }
    await onShareReveal(gift, trimmed);
  };

  const giftType = (gift.giftType in GIFT_OPTION_MAP
    ? gift.giftType
    : "gift") as GiftType;
  const meta = GIFT_OPTION_MAP[giftType];

  return (
    <AnimatePresence mode="wait">
      {phase === "unwrapping" ? (
        <motion.div
          key="lid-pop"
          initial={{ scale: 0.72, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.25, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 flex flex-col items-center justify-center py-28"
        >
          {/* Golden light burst */}
          <motion.div
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: [0.2, 2.1, 2.8], opacity: [0, 0.95, 0] }}
            transition={{ duration: 0.72, delay: 0.22, ease: "easeOut" }}
            className="pointer-events-none absolute h-44 w-44 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(254,240,138,0.95) 0%, rgba(244,196,48,0.55) 45%, rgba(244,196,48,0) 72%)",
            }}
          />

          {/* Animated two-piece popping gift box */}
          <motion.div
            animate={{
              rotate: [0, -10, 10, -7, 0],
              scale: [1, 1.06, 0.96, 1.08, 1],
            }}
            transition={{ duration: 0.34 }}
            className="relative h-32 w-32"
          >
            {/* Lid popping upward */}
            <motion.div
              initial={{ y: 0, rotate: 0, opacity: 1 }}
              animate={{ y: -92, rotate: -22, opacity: 0 }}
              transition={{
                delay: 0.28,
                duration: 0.45,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute inset-x-1 top-6 z-20 h-9 rounded-xl border border-[#fde68a]/60 bg-gradient-to-b from-[#f87171] to-[#c1121f] shadow-lg"
            >
              <div className="mx-auto h-full w-6 bg-gradient-to-b from-[#fef08a] to-[#f4c430]" />
              <div className="absolute -top-3.5 left-1/2 flex -translate-x-1/2 gap-0.5">
                <span className="h-4 w-5 -rotate-20 rounded-full bg-[#f4c430]" />
                <span className="h-4 w-5 rotate-20 rounded-full bg-[#fde68a]" />
              </div>
            </motion.div>

            {/* Base box */}
            <div className="absolute inset-x-3 bottom-3 top-14 rounded-b-2xl border border-[#fde68a]/40 bg-gradient-to-b from-[#c1121f] to-[#7f0b14] shadow-[0_18px_40px_rgba(193,18,31,0.5)]">
              <div className="mx-auto h-full w-6 bg-gradient-to-b from-[#f4c430] to-[#ca8a04]" />
            </div>
          </motion.div>

          <p className="mt-5 text-sm font-bold tracking-wide text-[#fde68a]">
            Unwrapping your secret gift...
          </p>
        </motion.div>
      ) : (
        <motion.div
          key="revealed-card"
          initial={{ scale: 0.82, y: 36, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          className="glass-card relative z-10 max-h-[92dvh] w-full max-w-[424px] overflow-y-auto rounded-t-[32px] border-[#f4c430]/40 bg-[#0d193a]/97 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 sm:rounded-[32px]"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close revealed gift"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Header icon & badge */}
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0.5, rotate: -14 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 18 }}
              className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[#f4c430]/45 bg-[#f4c430]/12 shadow-[0_0_28px_rgba(244,196,48,0.28)]"
            >
              <GiftIcon type={giftType} size={56} />
            </motion.div>

            <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-200">
              <Sparkles className="h-3 w-3 text-[#f4c430]" />
              {meta.label} • {formatColomboDate(gift.createdAt)}
            </span>

            <h2 id="reveal-gift-title" className="sr-only">
              Secret {meta.label} Message
            </h2>
          </div>

          {/* Secret message body */}
          <div className="mt-4 rounded-2xl border border-[#f4c430]/25 bg-[#081026]/85 px-5 py-5 text-center shadow-inner">
            <p className="font-display text-[19px] italic leading-relaxed text-white break-words">
              &ldquo;{gift.message}&rdquo;
            </p>
          </div>

          {/* Clue fades in ~300ms after the message card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.38 }}
            className="mt-3 rounded-2xl border border-white/12 bg-white/5 px-4 py-3 text-center"
          >
            <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
              <HelpCircle className="h-3 w-3 text-[#f4c430]" />
              Clue from your Secret Santa
            </p>
            <p className="mt-1 text-sm font-semibold text-[#fde68a]">
              {gift.clue ? gift.clue : "No clue left — total mystery!"}
            </p>
          </motion.div>

          {/* Guessed Sender Input */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.42, duration: 0.35 }}
            className="mt-4"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="guess-sender"
                className="text-xs font-semibold text-slate-200"
              >
                Who do you think sent this?
              </label>
              {savedIndicator ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                  <Check className="h-3 w-3" />
                  Saved
                </span>
              ) : null}
            </div>
            <input
              id="guess-sender"
              type="text"
              maxLength={60}
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              onBlur={() => void handleGuessCommit()}
              placeholder="Type your guess (e.g. Kavindi)..."
              className="h-12 w-full rounded-2xl border border-white/15 bg-[#081026]/85 px-4 text-sm text-white placeholder:text-slate-400/80 focus:border-[#f4c430] focus:outline-none focus:ring-2 focus:ring-[#f4c430]/30"
            />
          </motion.div>

          {/* Share Reveal CTA */}
          <div className="mt-5 space-y-2.5">
            <Button
              type="button"
              variant="festive"
              size="lg"
              loading={sharing}
              onClick={() => void handleShareClick()}
              className="w-full"
            >
              <Share2 className="h-4 w-4" />
              Share Reveal to WhatsApp Status
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Animated Gift Reveal modal:
 * 1. Pops the gift lid upward with a burst of golden light & confetti.
 * 2. Scales the secret message card up with a smooth spring.
 * 3. Fades in the clue line ~300ms after.
 */
export function UnwrapGiftModal({
  gift,
  playUnwrapAnimation,
  sharing,
  onClose,
  onSaveGuess,
  onShareReveal,
}: UnwrapGiftModalProps) {
  return (
    <AnimatePresence>
      {gift ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reveal-gift-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#040814]/82 backdrop-blur-md"
          />
          <UnwrapGiftModalBody
            key={`${gift.id}-${playUnwrapAnimation ? "anim" : "open"}`}
            gift={gift}
            playUnwrapAnimation={playUnwrapAnimation}
            sharing={sharing}
            onClose={onClose}
            onSaveGuess={onSaveGuess}
            onShareReveal={onShareReveal}
          />
        </div>
      ) : null}
    </AnimatePresence>
  );
}
