"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Gift,
  Lock,
  Sparkles,
  Trees,
} from "lucide-react";
import { DEMO_USERNAME, getSlotForIndex } from "@/lib/constants";
import { localPrefs, storage, type PublicGift } from "@/lib/storage";
import { fireFestiveConfetti } from "@/lib/utils";
import { ChristmasTree } from "./christmas-tree";
import { PinInputSlots } from "./pin-pad";
import { BrandFooter } from "./brand-footer";
import { Button } from "./ui/button";
import { GlassCard } from "./ui/card";
import { useToast } from "./providers";

const PREVIEW_ORNAMENTS: PublicGift[] = (
  ["gift", "star", "coffee", "cake", "candy", "bell"] as const
).map((giftType, idx) => {
  const slot = getSlotForIndex(idx);
  return {
    id: `preview-${giftType}`,
    giftType,
    isOpened: false,
    posX: slot.x,
    posY: slot.y,
    createdAt: "2026-12-01T00:00:00Z",
  };
});

export function LandingClient({
  initialDisplayCount,
}: {
  initialDisplayCount: number;
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [displayCount, setDisplayCount] = useState(initialDisplayCount);
  const [savedUsername, setSavedUsername] = useState<string | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setSavedUsername(localPrefs.getActiveUsername());
    });
    void storage
      .getStats()
      .then((stats) => setDisplayCount(stats.displayCount))
      .catch(() => {});
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleCreateTree = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = displayName.trim();
    if (trimmedName.length < 2) {
      setError("Please enter your name or nickname (at least 2 letters).");
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError("Please choose a 4-digit PIN to protect your private inbox.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const created = await storage.createTree({
        displayName: trimmedName,
        pin,
      });
      void fireFestiveConfetti({ x: 0.5, y: 0.42, particleCount: 90, spread: 80 });
      showToast(`Welcome, ${created.displayName}!`, {
        description: "Your Christmas tree is ready to share.",
        tone: "gold",
      });
      router.push(`/${encodeURIComponent(created.username)}/inbox?created=1`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create your tree. Please try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col items-center justify-between py-2">
      <div className="flex w-full flex-col items-center">
        {/* Returning owner quick shortcut */}
        {savedUsername ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-3"
          >
            <Link
              href={`/${encodeURIComponent(savedUsername)}/inbox`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#f4c430]/35 bg-[#122048]/80 px-3.5 py-1.5 text-xs font-semibold text-[#fde68a] backdrop-blur-md transition hover:border-[#f4c430] hover:bg-[#192b5e]"
            >
              <Lock className="h-3 w-3" />
              <span>Open my inbox (@{savedUsername})</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </motion.div>
        ) : null}

        {/* Festive Hero Header */}
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f4c430]/40 bg-[#f4c430]/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#fde68a] shadow-[0_0_20px_rgba(244,196,48,0.18)]">
            <Sparkles className="h-3 w-3 text-[#f4c430]" />
            by S.K.Tech
          </span>
          <h1 className="text-gold-gradient glow-gold-text mt-2 font-display text-[38px] font-extrabold leading-[1.06] tracking-tight sm:text-[42px]">
            Secret Santa
          </h1>
          <p className="mx-auto mt-1.5 max-w-[300px] text-[13px] leading-snug text-slate-300">
            Create your glowing Christmas tree &amp; collect anonymous gifts from friends.
          </p>
        </motion.header>

        {/* Enchanted animated mini Christmas Tree preview */}
        <div className="my-2">
          <ChristmasTree
            gifts={PREVIEW_ORNAMENTS}
            size="sm"
            interactive={false}
          />
        </div>

        {/* Zero-friction Create Tree Form */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="w-full"
        >
          <GlassCard className="p-5">
            <form onSubmit={handleCreateTree} className="space-y-4">
              <div>
                <label
                  htmlFor="owner-name"
                  className="mb-1.5 block text-xs font-semibold text-slate-200"
                >
                  Your Name / Nickname
                </label>
                <input
                  id="owner-name"
                  type="text"
                  maxLength={40}
                  required
                  autoComplete="given-name"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g. Nimali, Kasun, Dev..."
                  className="h-12 w-full rounded-2xl border border-white/15 bg-[#091128]/85 px-4 text-[15px] font-medium text-white placeholder:text-slate-400/80 focus:border-[#f4c430] focus:outline-none focus:ring-2 focus:ring-[#f4c430]/35"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="create-pin"
                    className="text-xs font-semibold text-slate-200"
                  >
                    4-Digit PIN{" "}
                    <span className="font-normal text-slate-400">
                      (unlocks your inbox)
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[11px] font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    {showPin ? (
                      <>
                        <EyeOff className="h-3 w-3" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3" /> Show
                      </>
                    )}
                  </button>
                </div>
                <PinInputSlots
                  id="create-pin"
                  value={pin}
                  onChange={(next) => {
                    setPin(next);
                    if (error) setError(null);
                  }}
                  showDigits={showPin}
                  error={Boolean(error && pin.length < 4)}
                  disabled={submitting}
                />
              </div>

              {error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-400/35 bg-rose-500/12 px-3 py-2 text-xs font-medium text-rose-200"
                >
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
                <Trees className="h-4.5 w-4.5" />
                Create My Christmas Tree
              </Button>
            </form>
          </GlassCard>
        </motion.div>

        {/* Live-feeling social counter */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-4 flex flex-col items-center gap-2 text-center"
        >
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0e1a3a]/80 px-3.5 py-2 text-[11px] font-medium text-slate-200 backdrop-blur-md whitespace-nowrap">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span>
              🎁 Join{" "}
              <strong className="font-bold tabular-nums text-[#fde68a]">
                {displayCount.toLocaleString()}+
              </strong>{" "}
              friends sharing secret Christmas gifts!
            </span>
          </div>

          <Link
            href={`/${DEMO_USERNAME}`}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold text-slate-300 transition hover:bg-white/6 hover:text-[#fde68a]"
          >
            <Gift className="h-3.5 w-3.5 text-[#f4c430]" />
            <span>Explore demo tree (Kasun)</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </motion.div>
      </div>

      <BrandFooter />
    </main>
  );
}
