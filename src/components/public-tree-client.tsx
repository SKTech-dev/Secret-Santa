"use client";

import React, { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ExternalLink,
  Gift as GiftLucide,
  Lock,
  Sparkles,
  ThumbsUp,
  Trees,
} from "lucide-react";
import {
  GIFT_OPTION_MAP,
  type GiftType,
  SKTECH_FACEBOOK_URL,
} from "@/lib/constants";
import {
  localPrefs,
  storage,
  type PublicGift,
  type PublicTreeData,
} from "@/lib/storage";
import { fireFestiveConfetti, pluralize } from "@/lib/utils";
import { ChristmasTree } from "./christmas-tree";
import { CountdownTimer } from "./countdown-timer";
import { GiftIcon } from "./gift-icon";
import { SendGiftDrawer } from "./send-gift-drawer";
import { BrandFooter } from "./brand-footer";
import { Button } from "./ui/button";
import { GlassCard } from "./ui/card";
import { usePwaInstall, useToast } from "./providers";

interface FlyingGiftState {
  giftType: GiftType;
  startX: number;
  startY: number;
  midX: number;
  midY: number;
  endX: number;
  endY: number;
}

export function PublicTreeClient({
  initialData,
}: {
  initialData: PublicTreeData;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { promptInstallDirect } = usePwaInstall();
  const treeWrapperRef = useRef<HTMLDivElement | null>(null);

  const [tree] = useState(initialData.tree);
  const [gifts, setGifts] = useState<PublicGift[]>(initialData.gifts);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [flyingGift, setFlyingGift] = useState<FlyingGiftState | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [newestGiftId, setNewestGiftId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastSentType, setLastSentType] = useState<GiftType>("gift");

  const handleSelectOrnament = useCallback(
    (gift: PublicGift) => {
      const giftType = (gift.giftType in GIFT_OPTION_MAP
        ? gift.giftType
        : "gift") as GiftType;
      const meta = GIFT_OPTION_MAP[giftType];
      showToast(`Shh! Secret ${meta.label} is sealed`, {
        description: `Only ${tree.displayName} can unwrap it on Dec 24 at 11:59 PM.`,
        tone: "gold",
      });
    },
    [showToast, tree.displayName]
  );

  const handleSendGift = async (payload: {
    giftType: GiftType;
    message: string;
    clue: string;
  }) => {
    setSubmitting(true);
    try {
      const created = await storage.sendGift(tree.username, payload);
      setDrawerOpen(false);
      setSubmitting(false);
      setLastSentType(payload.giftType);

      // Compute viewport coordinates for the curved parabolic flying-gift arc
      const rect = treeWrapperRef.current?.getBoundingClientRect();
      const vw = typeof window !== "undefined" ? window.innerWidth : 390;
      const vh = typeof window !== "undefined" ? window.innerHeight : 844;
      const startX = vw / 2;
      const startY = vh - 78;
      const endX = rect ? rect.left + (rect.width * created.posX) / 100 : vw / 2;
      const endY = rect ? rect.top + (rect.height * created.posY) / 100 : vh * 0.48;
      const arcOffset = endX >= startX ? -68 : 68;
      const midX = (startX + endX) / 2 + arcOffset;
      const midY = Math.min(startY, endY) - 115;

      setFlyingGift({
        giftType: payload.giftType,
        startX,
        startY,
        midX,
        midY,
        endX,
        endY,
      });

      // Land gift onto the branch with a gentle tree shake & sparkle burst
      window.setTimeout(() => {
        setFlyingGift(null);
        setNewestGiftId(created.id);
        setGifts((prev) => [...prev, created]);
        setShakeKey((k) => k + 1);
        void fireFestiveConfetti({
          x: Math.max(0.15, Math.min(0.85, endX / vw)),
          y: Math.max(0.18, Math.min(0.75, endY / vh)),
          particleCount: 75,
          spread: 76,
        });
      }, 760);

      // Show viral success view & S.K.Tech Facebook promo card right after sparkle burst
      window.setTimeout(() => {
        setShowSuccess(true);
      }, 1350);
    } catch (err) {
      setSubmitting(false);
      showToast(
        err instanceof Error ? err.message : "Could not send your secret gift",
        { tone: "error" }
      );
    }
  };

  const handleCreateOwnTree = async () => {
    // 1. Trigger native PWA install prompt (or show install guide banner if unavailable)
    try {
      await promptInstallDirect();
    } catch {
      // Continue smoothly if install prompt is unavailable or dismissed
    }

    // 2. Request browser notification permission for gift & status alerts
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      try {
        const permission = await Notification.requestPermission();
        if (permission === "granted") {
          localPrefs.setNotificationsEnabled(true);
        }
      } catch {
        // Ignore in restricted WebViews
      }
    }

    // 3. Navigate to Create Tree page
    router.push("/");
  };

  return (
    <main className="flex flex-1 flex-col">
      {/* Compact top navigation bar */}
      <header className="flex items-center justify-between gap-2 py-1">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-bold text-[#fde68a] backdrop-blur-md transition hover:border-[#f4c430]/45 hover:bg-white/10 whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#f4c430]" />
          Secret Santa
        </Link>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#f4c430]/35 bg-[#c1121f]/25 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md whitespace-nowrap shrink-0">
            <GiftLucide className="h-3.5 w-3.5 text-[#f4c430]" />
            <span className="tabular-nums">{gifts.length}</span>
            <span className="text-slate-200">{pluralize(gifts.length, "Gift")}</span>
          </div>

          <Link
            href={`/${encodeURIComponent(tree.username)}/inbox`}
            className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/6 px-2.5 py-1.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-white/25 hover:bg-white/12 whitespace-nowrap shrink-0"
          >
            <Lock className="h-3 w-3 text-[#f4c430]" />
            Inbox
          </Link>
        </div>
      </header>

      {/* Owner Title & Countdown */}
      <section className="mt-3 text-center">
        <h1 className="text-gold-gradient glow-gold-text font-display text-[30px] font-extrabold leading-tight sm:text-[34px] break-words">
          {tree.displayName}&rsquo;s Tree
        </h1>
        <p className="mt-1 text-xs font-medium text-slate-300">
          {gifts.length === 0
            ? "Be the first friend to hang an anonymous Christmas gift!"
            : "Tap an ornament to peek — messages stay hidden until Christmas Eve."}
        </p>

        <CountdownTimer compact className="mt-3" />
      </section>

      {/* Hero Interactive Christmas Tree */}
      <section className="relative my-auto flex flex-1 flex-col items-center justify-center py-3">
        <div ref={treeWrapperRef} className="w-full">
          <ChristmasTree
            gifts={gifts}
            size="lg"
            shakeKey={shakeKey}
            newestGiftId={newestGiftId}
            onSelectGift={handleSelectOrnament}
          />
        </div>
      </section>

      {/* Primary CTA or Post-Send Success View */}
      <section className="sticky bottom-3 z-20 mt-2 w-full">
        <AnimatePresence mode="wait">
          {!showSuccess ? (
            <motion.div
              key="add-cta"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="flex flex-col items-center gap-2"
            >
              <Button
                type="button"
                variant="festive"
                size="lg"
                onClick={() => setDrawerOpen(true)}
                className="w-full shadow-[0_14px_36px_rgba(193,18,31,0.52)]"
              >
                <GiftLucide className="h-5 w-5" />
                Add a Secret Gift
              </Button>
              <Link
                href="/"
                className="text-[11px] font-medium text-slate-400 transition hover:text-[#fde68a]"
              >
                Want your own tree? Create one in 10 seconds →
              </Link>
            </motion.div>
          ) : (
            <motion.div
              key="success-panel"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="space-y-3"
            >
              <GlassCard className="border-emerald-400/40 bg-[#0b1530]/96 p-5 text-center shadow-[0_20px_50px_rgba(2,5,14,0.85)]">
                <div className="mx-auto mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f4c430]/45 bg-[#f4c430]/14">
                  <GiftIcon type={lastSentType} size={40} />
                </div>
                <h2 className="font-display text-xl font-bold text-white">
                  Secret Gift Delivered! ✨
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Your anonymous wish is now glowing on{" "}
                  <strong className="text-[#fde68a]">{tree.displayName}&rsquo;s</strong>{" "}
                  tree. It unlocks on Dec 24 at 11:59 PM!
                </p>

                <div className="mt-4 space-y-2.5">
                  <Button
                    type="button"
                    variant="festive"
                    size="lg"
                    onClick={() => void handleCreateOwnTree()}
                    className="w-full"
                  >
                    <Trees className="h-4.5 w-4.5" />
                    Create Your Own Secret Santa Tree!
                  </Button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowSuccess(false);
                      setDrawerOpen(true);
                    }}
                    className="inline-flex h-9 w-full items-center justify-center rounded-xl text-xs font-semibold text-slate-300 transition hover:bg-white/8 hover:text-white"
                  >
                    + Send another secret gift
                  </button>
                </div>
              </GlassCard>

              {/* Subtle S.K.Tech Facebook promo card */}
              <GlassCard subtle className="border-[#1877F2]/30 bg-[#0d1836]/88 p-4">
                <p className="text-center text-xs leading-relaxed text-slate-200">
                  Enjoyed this? Follow{" "}
                  <strong className="text-[#fde68a]">S.K.Tech</strong> on
                  Facebook to see our next real-world tech innovations!
                </p>
                <a
                  href={SKTECH_FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 block w-full"
                >
                  <Button variant="facebook" size="sm" className="h-10 w-full text-xs">
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Follow on Facebook
                    <ExternalLink className="h-3 w-3 opacity-80" />
                  </Button>
                </a>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <BrandFooter className="pt-4" />

      {/* Slide-up Secret Gift Drawer */}
      <SendGiftDrawer
        open={drawerOpen}
        recipientName={tree.displayName}
        submitting={submitting}
        onClose={() => setDrawerOpen(false)}
        onSubmit={handleSendGift}
      />

      {/* Flying-gift curved parabolic arc animation */}
      <AnimatePresence>
        {flyingGift ? (
          <motion.div
            key="flying-ornament"
            aria-hidden="true"
            initial={{
              x: flyingGift.startX - 28,
              y: flyingGift.startY - 28,
              scale: 1.45,
              rotate: -18,
              opacity: 0.95,
            }}
            animate={{
              x: [
                flyingGift.startX - 28,
                flyingGift.midX - 28,
                flyingGift.endX - 22,
              ],
              y: [
                flyingGift.startY - 28,
                flyingGift.midY - 28,
                flyingGift.endY - 22,
              ],
              scale: [1.45, 1.25, 0.72],
              rotate: [-18, 16, 0],
              opacity: [1, 1, 0.95],
            }}
            exit={{ scale: 1.8, opacity: 0 }}
            transition={{
              duration: 0.74,
              times: [0, 0.48, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-none fixed left-0 top-0 z-[70] drop-shadow-[0_0_24px_rgba(244,196,48,0.85)]"
          >
            <GiftIcon type={flyingGift.giftType} size={56} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
