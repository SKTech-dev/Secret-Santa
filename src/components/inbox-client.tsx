"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  BellRing,
  Check,
  Copy,
  Download,
  ExternalLink,
  Gift as GiftLucide,
  KeyRound,
  Lock,
  LogOut,
  Share,
  Sparkles,
  Unlock,
  X,
} from "lucide-react";
import {
  DEMO_PIN,
  DEMO_USERNAME,
  GIFT_OPTION_MAP,
  type GiftType,
  REVEAL_TARGET_MS,
} from "@/lib/constants";
import {
  localPrefs,
  storage,
  type Gift,
  type PublicGift,
  type TreeSummary,
} from "@/lib/storage";
import {
  buildWhatsAppShareUrl,
  canShareFilesNatively,
  downloadStatusCardBlob,
  renderAnimatedInviteStatus,
  renderElementToPngBlob,
  shareCachedStatusFile,
  shareOrDownloadStatusCard,
} from "@/lib/status-card";
import {
  cn,
  copyToClipboard,
  fireFestiveConfetti,
  getPublicShareBase,
  getPublicShareDisplay,
  getPublicShareUrl,
  pluralize,
} from "@/lib/utils";
import { ChristmasTree } from "./christmas-tree";
import { CountdownTimer } from "./countdown-timer";
import { GiftIcon } from "./gift-icon";
import { PinInputSlots, PinKeypad } from "./pin-pad";
import { SoftGateModal } from "./soft-gate-modal";
import { UnwrapGiftModal } from "./unwrap-gift-modal";
import { InviteStatusCard, RevealStatusCard } from "./status-cards";
import { BrandFooter } from "./brand-footer";
import { Button } from "./ui/button";
import { GlassCard } from "./ui/card";
import { usePwaInstall, useToast } from "./providers";

interface InboxClientProps {
  username: string;
  initialTree: TreeSummary;
  initialGifts: Gift[] | null; // null => locked, show 4-digit PIN gate
  justCreated?: boolean;
}

export function InboxClient({
  username,
  initialTree,
  initialGifts,
  justCreated = false,
}: InboxClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { triggerInstallPrompt } = usePwaInstall();

  const [tree, setTree] = useState<TreeSummary>(initialTree);
  const [gifts, setGifts] = useState<Gift[] | null>(initialGifts);
  const [unlocked, setUnlocked] = useState<boolean>(initialGifts !== null);

  // PIN gate state
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [verifyingPin, setVerifyingPin] = useState(false);

  // Reveal & preferences state
  const [isRealChristmas, setIsRealChristmas] = useState(false);
  const [devPreviewUnlocked, setDevPreviewUnlocked] = useState(false);
  const [fbUnlocked, setFbUnlocked] = useState(false);
  const [notifyEnabled, setNotifyEnabled] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Modals & status card generation
  const [pendingGiftForGate, setPendingGiftForGate] = useState<Gift | null>(null);
  const [activeGift, setActiveGift] = useState<Gift | null>(null);
  const [animateUnwrap, setAnimateUnwrap] = useState(false);
  const [sharingInvite, setSharingInvite] = useState(false);
  const [sharingReveal, setSharingReveal] = useState(false);
  const [revealCardState, setRevealCardState] = useState<{
    gift: Gift;
    guessedSender: string;
  } | null>(null);
  const [readyStatusShare, setReadyStatusShare] = useState<{
    blob: Blob;
    previewUrl: string;
    filename: string;
    title: string;
    text?: string;
    whatsappCardText?: string;
    isVideo: boolean;
    canNativeShare: boolean;
    alreadyDownloaded: boolean;
  } | null>(null);

  const openReadyStatusShare = useCallback(
    (payload: {
      blob: Blob;
      filename: string;
      title: string;
      text?: string;
      whatsappCardText?: string;
      isVideo: boolean;
      alreadyDownloaded: boolean;
    }) => {
      const previewUrl = URL.createObjectURL(payload.blob);
      setReadyStatusShare((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
        return {
          ...payload,
          previewUrl,
          canNativeShare: canShareFilesNatively(payload.blob.type || "image/png"),
        };
      });
    },
    []
  );

  const closeReadyStatusShare = useCallback(() => {
    setReadyStatusShare((prev) => {
      if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (readyStatusShare?.previewUrl) {
        URL.revokeObjectURL(readyStatusShare.previewUrl);
      }
    };
  }, [readyStatusShare]);

  const inviteCardRef = useRef<HTMLDivElement | null>(null);
  const revealCardRef = useRef<HTMLDivElement | null>(null);
  const celebratedRef = useRef(false);

  const revealModeActive = isRealChristmas || devPreviewUnlocked;

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setIsRealChristmas(Date.now() >= REVEAL_TARGET_MS);
      setDevPreviewUnlocked(localPrefs.isDevPreviewUnlocked());
      setFbUnlocked(localPrefs.isFbUnlocked());

      if (
        "Notification" in window &&
        Notification.permission === "granted" &&
        localPrefs.isNotificationsEnabled()
      ) {
        setNotifyEnabled(true);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (unlocked) {
      localPrefs.setActiveUsername(tree.username);
    }
  }, [unlocked, tree.username]);

  // Trigger celebratory sparkle burst & clean up `?created=1` once right after tree creation
  useEffect(() => {
    if (unlocked && justCreated && !celebratedRef.current) {
      celebratedRef.current = true;
      window.setTimeout(() => {
        void fireFestiveConfetti({
          x: 0.5,
          y: 0.34,
          particleCount: 95,
          spread: 86,
        });
      }, 240);
      router.replace(`/${encodeURIComponent(tree.username)}/inbox`, {
        scroll: false,
      });
    }
  }, [unlocked, justCreated, router, tree.username]);

  // Gentle live refresh of inbox gifts when owner is unlocked & tab is visible
  useEffect(() => {
    if (!unlocked) return;

    const syncInbox = async () => {
      try {
        const result = await storage.getInbox(tree.username);
        if (result.status === "ok") {
          const prevCount = localPrefs.getLastGiftCount(tree.username);
          const nextCount = result.data.gifts.length;
          localPrefs.setLastGiftCount(tree.username, nextCount);
          setTree(result.data.tree);
          setGifts(result.data.gifts);

          if (
            prevCount !== null &&
            nextCount > prevCount &&
            notifyEnabled &&
            typeof window !== "undefined" &&
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            new Notification("🎁 New Secret Santa Gift!", {
              body: `Someone just hung a secret gift on ${result.data.tree.displayName}'s tree!`,
              icon: "/santa/icons/icon-192.png",
            });
          }
        }
      } catch {
        // Ignore transient polling errors
      }
    };

    if (gifts) {
      localPrefs.setLastGiftCount(tree.username, gifts.length);
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncInbox();
      }
    }, 18000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlocked, tree.username, notifyEnabled]);

  const submitPin = useCallback(
    async (code: string) => {
      if (!/^\d{4}$/.test(code) || verifyingPin) return;
      setVerifyingPin(true);
      setPinError(null);
      try {
        const res = await storage.verifyPin(username, { pin: code });
        if (!res.ok) {
          setPinError(res.error ?? "Incorrect 4-digit PIN.");
          setPin("");
          setVerifyingPin(false);
          return;
        }
        const inboxRes = await storage.getInbox(username);
        if (inboxRes.status === "ok") {
          setTree(inboxRes.data.tree);
          setGifts(inboxRes.data.gifts);
          setUnlocked(true);
          localPrefs.setActiveUsername(inboxRes.data.tree.username);
          showToast(`Welcome back, ${inboxRes.data.tree.displayName}!`, {
            tone: "gold",
          });
        } else {
          setPinError("Could not unlock inbox. Please try again.");
        }
      } catch {
        setPinError("Network error while checking PIN.");
      } finally {
        setVerifyingPin(false);
      }
    },
    [username, verifyingPin, showToast]
  );

  // Auto-verify as soon as the 4th digit is typed/tapped
  const handlePinChange = (next: string) => {
    setPin(next);
    if (pinError) setPinError(null);
    if (next.length === 4) {
      void submitPin(next);
    }
  };

  const handleDemoUnlock = async () => {
    if (verifyingPin) return;
    setVerifyingPin(true);
    setPinError(null);
    try {
      const targetUser = tree.isDemo ? username : DEMO_USERNAME;
      const res = await storage.verifyPin(targetUser, { demo: true });
      if (!res.ok) {
        setPinError(res.error ?? "Demo unlock unavailable.");
        setVerifyingPin(false);
        return;
      }

      if (targetUser === username) {
        const inboxRes = await storage.getInbox(username);
        if (inboxRes.status === "ok") {
          setTree(inboxRes.data.tree);
          setGifts(inboxRes.data.gifts);
          setUnlocked(true);
          showToast("Demo inbox unlocked!", {
            description: "Toggle Dec 25 Preview to unwrap gifts immediately.",
            tone: "gold",
          });
        }
      } else {
        showToast("Opening Kasun's Demo Inbox...", {
          description: "Your own tree stays safely protected by your 4-digit PIN.",
          tone: "info",
        });
        router.push(`/${DEMO_USERNAME}/inbox`);
      }
    } catch {
      setPinError("Could not open demo inbox.");
    } finally {
      setVerifyingPin(false);
    }
  };

  const handleLockInbox = async () => {
    await storage.clearSession();
    setUnlocked(false);
    setGifts(null);
    setPin("");
    setActiveGift(null);
    showToast("Inbox locked", { tone: "info" });
  };

  // Share Panel Primary Button 1: Generate clean 9:16 animated snowing WhatsApp Status (no links on video)
  // + silently copy clickable link caption & offer 1-tap clickable WhatsApp Link Card option
  const handleShareInviteCard = async () => {
    if (sharingInvite) return;
    setSharingInvite(true);
    try {
      const media = await renderAnimatedInviteStatus({
        ctaText: "Be My Secret Santa",
        footerText: "Secret Santa by S.K.Tech",
        durationMs: 4000,
      });
      const shareUrl = getPublicShareUrl(tree.username);
      const clickableCaption = `🎄 Be my Secret Santa! Tap here 👇 ${shareUrl}`;
      const filename = `secret-santa-${tree.username}-status.${media.extension}`;
      const title = `${tree.displayName}'s Secret Santa`;

      // Silently copy clickable caption so users can paste it if posting the snowing video
      void copyToClipboard(clickableCaption);

      const outcome = await shareOrDownloadStatusCard({
        blob: media.blob,
        filename,
        title,
      });

      if (outcome === "shared") {
        showToast("Shared! Paste the copied link in caption if needed", {
          tone: "success",
        });
        window.setTimeout(() => triggerInstallPrompt(), 550);
      } else if (outcome === "needs_gesture" || outcome === "downloaded") {
        openReadyStatusShare({
          blob: media.blob,
          filename,
          title,
          whatsappCardText: clickableCaption,
          isVideo: media.isVideo,
          alreadyDownloaded: outcome === "downloaded",
        });
        if (outcome === "downloaded") {
          showToast(
            media.isVideo
              ? "9:16 Snowing Status Video saved!"
              : "9:16 Status Card saved!",
            {
              description: "Post the video (link copied for caption) or share the clickable card below.",
              tone: "gold",
            }
          );
        }
      }
    } catch (err) {
      console.error("Invite status generation failed:", err);
      showToast("Could not generate Status", {
        description: "Please try again in a moment.",
        tone: "error",
      });
    } finally {
      setSharingInvite(false);
    }
  };

  // Share Panel Primary Button 2: Copy personal link (sktech.lk/santa/[username])
  const handleCopyLink = async () => {
    const shareUrl = getPublicShareUrl(tree.username);
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopiedLink(true);
      showToast("Link copied!", {
        description: `Paste ${getPublicShareDisplay(tree.username)} into WhatsApp About (Bio) or Groups.`,
        tone: "success",
      });
      window.setTimeout(() => setCopiedLink(false), 2200);
    } else {
      showToast("Copy failed — select and copy your link below.", {
        tone: "error",
      });
    }
  };

  // Subtle Browser Push Notification permission toggle
  const handleToggleNotifications = async () => {
    if (notifyEnabled) {
      setNotifyEnabled(false);
      localPrefs.setNotificationsEnabled(false);
      showToast("Notifications paused", { tone: "info" });
      return;
    }

    if (typeof window === "undefined" || !("Notification" in window)) {
      showToast("Browser notifications aren’t supported here", {
        description: "Install the app to your Home Screen for quick check-ins!",
        tone: "info",
      });
      return;
    }

    try {
      const permission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();

      if (permission === "granted") {
        setNotifyEnabled(true);
        localPrefs.setNotificationsEnabled(true);
        showToast("Notifications enabled! 🔔", {
          description: "We’ll alert you when a gift arrives & before status expires.",
          tone: "success",
        });
      } else {
        showToast("Notifications blocked by browser", {
          description: "You can enable them anytime in site settings.",
          tone: "info",
        });
      }
    } catch {
      showToast("Could not request notification permission", { tone: "error" });
    }
  };

  const handleToggleDevPreview = () => {
    const next = !devPreviewUnlocked;
    setDevPreviewUnlocked(next);
    localPrefs.setDevPreviewUnlocked(next);
    showToast(
      next
        ? "Dec 25 Reveal Preview enabled! 🎄"
        : "Switched back to Countdown mode",
      {
        description: next
          ? "Tap any glowing gift below or on your tree to unwrap it."
          : "Gifts will stay locked until Dec 24 at 11:59 PM.",
        tone: next ? "gold" : "info",
      }
    );
  };

  const openGiftModal = useCallback(
    async (gift: Gift) => {
      const isFirstOpen = !gift.isOpened;
      setAnimateUnwrap(isFirstOpen);
      setActiveGift(gift);

      if (isFirstOpen) {
        // Optimistically mark opened & persist to PostgreSQL
        setGifts((prev) =>
          prev
            ? prev.map((item) =>
                item.id === gift.id ? { ...item, isOpened: true } : item
              )
            : prev
        );
        try {
          const updated = await storage.updateGift(tree.username, gift.id, {
            isOpened: true,
          });
          setGifts((prev) =>
            prev
              ? prev.map((item) => (item.id === updated.id ? updated : item))
              : prev
          );
          setActiveGift(updated);
        } catch {
          // Keep UI open even if background sync fails
        }
      }
    },
    [tree.username]
  );

  const handleGiftTap = useCallback(
    (gift: Gift) => {
      if (!revealModeActive) {
        showToast("Locked until Dec 24 at 11:59 PM! 🎁", {
          description: 'Use "Preview Unlocked Mode — Dec 25" below to test unwrapping now.',
          tone: "gold",
        });
        return;
      }

      if (!fbUnlocked) {
        setPendingGiftForGate(gift);
        return;
      }

      void openGiftModal(gift);
    },
    [revealModeActive, fbUnlocked, openGiftModal, showToast]
  );

  const handleSoftGateUnlock = (method: "facebook" | "skip") => {
    localPrefs.setFbUnlocked(true);
    setFbUnlocked(true);
    const giftToOpen = pendingGiftForGate;
    setPendingGiftForGate(null);

    showToast(
      method === "facebook"
        ? "Thank you for supporting S.K.Tech! 💛"
        : "All gifts unlocked!",
      { tone: "gold" }
    );

    if (giftToOpen) {
      window.setTimeout(() => void openGiftModal(giftToOpen), 160);
    }
  };

  const handleSaveGuess = async (giftId: string, guessedSender: string) => {
    try {
      const updated = await storage.updateGift(tree.username, giftId, {
        guessedSender: guessedSender || null,
      });
      setGifts((prev) =>
        prev
          ? prev.map((item) => (item.id === updated.id ? updated : item))
          : prev
      );
      setActiveGift((curr) => (curr?.id === updated.id ? updated : curr));
    } catch {
      showToast("Could not save your guess", { tone: "error" });
    }
  };

  const handleShareRevealCard = async (gift: Gift, guessedSender: string) => {
    if (sharingReveal) return;
    setSharingReveal(true);
    setRevealCardState({ gift, guessedSender });

    try {
      // Wait 2 animation frames so React renders the offscreen RevealStatusCard
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
      if (!revealCardRef.current) {
        throw new Error("Reveal card node missing");
      }

      const blob = await renderElementToPngBlob(revealCardRef.current);
      const filename = `secret-santa-reveal-${tree.username}.png`;
      const title = "Secret Gift Revealed!";
      const text = `Look what my Secret Santa sent me! 🎁 Create yours at ${getPublicShareBase()}`;

      // Auto-copy the clickable caption so users can paste it right into WhatsApp Status
      void copyToClipboard(text);

      const outcome = await shareOrDownloadStatusCard({
        blob,
        filename,
        title,
        text,
      });

      if (outcome === "shared") {
        showToast("Reveal card shared! Paste copied link in caption", {
          tone: "success",
        });
        window.setTimeout(() => triggerInstallPrompt(), 600);
      } else if (outcome === "needs_gesture" || outcome === "downloaded") {
        openReadyStatusShare({
          blob,
          filename,
          title,
          text,
          isVideo: false,
          alreadyDownloaded: outcome === "downloaded",
        });
        if (outcome === "downloaded") {
          showToast("Reveal Card saved & link copied!", {
            description: "Post to WhatsApp Status and paste the copied clickable link in the caption.",
            tone: "gold",
          });
        }
      }
    } catch (err) {
      console.error("Reveal card generation failed:", err);
      showToast("Could not generate Reveal Card", { tone: "error" });
    } finally {
      setSharingReveal(false);
    }
  };

  // ---------------- LOCKED VIEW (4-DIGIT PIN GATE) ----------------
  if (!unlocked || gifts === null) {
    return (
      <main className="flex flex-1 flex-col justify-between py-2">
        <div className="flex items-center justify-between">
          <Link
            href={`/${encodeURIComponent(username)}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:bg-white/12"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Tree
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f4c430]/35 bg-[#f4c430]/10 px-3 py-1 text-xs font-bold text-[#fde68a]">
            <GiftLucide className="h-3.5 w-3.5 text-[#f4c430]" />
            {tree.giftCount} {pluralize(tree.giftCount, "Gift")}
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="my-auto py-6"
        >
          <GlassCard className="p-6 text-center">
            <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f4c430]/40 bg-[#f4c430]/12 shadow-[0_0_24px_rgba(244,196,48,0.22)]">
              <Lock className="h-6 w-6 text-[#f4c430]" />
            </div>

            <h1 className="font-display text-2xl font-bold text-white break-words">
              {tree.displayName}&rsquo;s Inbox
            </h1>
            <p className="mt-1 text-xs text-slate-300">
              Enter your 4-digit PIN to share your tree &amp; view your gifts.
            </p>

            <div className="mt-5">
              <PinInputSlots
                id="unlock-pin"
                value={pin}
                onChange={handlePinChange}
                error={Boolean(pinError)}
                disabled={verifyingPin}
                label="Enter 4-digit PIN to unlock inbox"
                autoFocus
              />
            </div>

            {pinError ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-rose-400/35 bg-rose-500/12 px-3 py-2 text-xs font-medium text-rose-200"
              >
                {pinError}
              </p>
            ) : (
              <p className="mt-3 text-[11px] text-slate-400">
                {verifyingPin ? "Checking your PIN..." : "PIN unlocks automatically on 4th digit"}
              </p>
            )}

            <div className="mt-5">
              <PinKeypad
                value={pin}
                onChange={handlePinChange}
                disabled={verifyingPin}
              />
            </div>

            <div className="mt-5 border-t border-white/10 pt-4">
              <button
                type="button"
                disabled={verifyingPin}
                onClick={() => void handleDemoUnlock()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#f4c430]/35 bg-[#f4c430]/10 px-4 py-2 text-xs font-semibold text-[#fde68a] transition hover:border-[#f4c430] hover:bg-[#f4c430]/18 disabled:opacity-50"
              >
                <KeyRound className="h-3.5 w-3.5" />
                {tree.isDemo
                  ? `Demo Unlock${tree.username === DEMO_USERNAME ? ` (PIN ${DEMO_PIN})` : ""}`
                  : "Demo Unlock (Open Sample Inbox)"}
              </button>
            </div>
          </GlassCard>
        </motion.div>

        <BrandFooter />
      </main>
    );
  }

  // ---------------- UNLOCKED OWNER DASHBOARD ----------------
  const openedCount = gifts.filter((g) => g.isOpened).length;
  const publicGiftMap = new Map<string, Gift>(gifts.map((g) => [g.id, g]));

  return (
    <main className="flex flex-1 flex-col pb-4">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-2 py-1">
        <Link
          href={`/${encodeURIComponent(tree.username)}`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-white/25 hover:bg-white/12 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Public Tree
        </Link>

        <span className="truncate text-xs font-bold text-[#fde68a]">
          @{tree.username}
        </span>

        <button
          type="button"
          onClick={() => void handleLockInbox()}
          aria-label="Lock inbox"
          className="inline-flex items-center gap-1 rounded-xl border border-white/12 bg-white/6 px-2.5 py-1.5 text-xs font-semibold text-slate-300 backdrop-blur-md transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-200 whitespace-nowrap shrink-0"
        >
          <LogOut className="h-3.5 w-3.5" />
          Lock
        </button>
      </header>

      {/* Hero Tree & Gift Status */}
      <section className="mt-3 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#f4c430]/35 bg-[#c1121f]/25 px-3.5 py-1 text-xs font-bold text-[#fde68a]">
          <Sparkles className="h-3.5 w-3.5 text-[#f4c430]" />
          <span>
            {gifts.length} Secret {pluralize(gifts.length, "Gift")}{" "}
            {revealModeActive
              ? `• ${openedCount} Opened`
              : "Waiting"}
          </span>
        </div>

        <h1 className="text-gold-gradient glow-gold-text mt-2 font-display text-[28px] font-extrabold leading-tight sm:text-[32px] break-words">
          {tree.displayName}&rsquo;s Dashboard
        </h1>

        <div className="my-2">
          <ChristmasTree
            gifts={gifts}
            size="md"
            popOnMount={justCreated}
            revealUnlocked={revealModeActive}
            showOpenedBadges={revealModeActive}
            onSelectGift={(pub: PublicGift) => {
              const full = publicGiftMap.get(pub.id);
              if (full) handleGiftTap(full);
            }}
          />
        </div>

        <CountdownTimer
          compact
          forceUnlocked={revealModeActive}
          className="mt-1"
        />
      </section>

      {/* Post-Creation / Share Panel — EXACTLY 2 Primary Buttons */}
      <section className="mt-5" aria-label="Share your tree">
        <GlassCard className="p-4.5">
          <div className="mb-3.5 text-center">
            <h2 className="text-sm font-bold text-white">
              Invite Friends to Send Secret Gifts
            </h2>
            <p className="mt-0.5 text-[11px] font-medium text-[#fde68a]/85 break-all">
              {getPublicShareDisplay(tree.username)}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {/* Primary Button 1 */}
            <Button
              type="button"
              variant="festive"
              size="lg"
              loading={sharingInvite}
              onClick={() => void handleShareInviteCard()}
              className="w-full text-[15px]"
            >
              <Share className="h-4.5 w-4.5 shrink-0" />
              <span>Share to WhatsApp Status &amp; Save</span>
            </Button>

            {/* Primary Button 2 */}
            <Button
              type="button"
              variant="goldOutline"
              size="default"
              onClick={() => void handleCopyLink()}
              className="w-full text-[14px]"
            >
              {copiedLink ? (
                <>
                  <Check className="h-4 w-4 text-emerald-300" />
                  <span className="text-emerald-200">Link Copied for Bio / Groups!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" />
                  <span>Copy Link for Bio / Groups</span>
                </>
              )}
            </Button>
          </div>
        </GlassCard>

        {/* Subtle Browser Push Notification Toggle */}
        <button
          type="button"
          onClick={() => void handleToggleNotifications()}
          className={cn(
            "mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl border px-3.5 py-2.5 text-center text-[11px] font-medium transition backdrop-blur-md",
            notifyEnabled
              ? "border-emerald-400/40 bg-emerald-500/12 text-emerald-200"
              : "border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/8 hover:text-white"
          )}
        >
          {notifyEnabled ? (
            <BellRing className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
          ) : (
            <Bell className="h-3.5 w-3.5 shrink-0 text-[#f4c430]" />
          )}
          <span>
            {notifyEnabled
              ? "Notifications on — alerting you on new gifts & status expiry"
              : "Notify me when I get a gift & before my status expires"}
          </span>
        </button>
      </section>

      {/* Developer Preview Toggle for Dec 25 Reveal Mode */}
      {!isRealChristmas ? (
        <section className="mt-5">
          <div className="glass-card-subtle flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
            <div className="min-w-0">
              <p className="text-xs font-bold text-white">
                Preview Unlocked Mode — Dec 25
              </p>
              <p className="text-[10px] text-slate-400">
                Developer toggle to test gift unwrapping now
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={devPreviewUnlocked}
              aria-label="Preview Unlocked Mode — Dec 25"
              onClick={handleToggleDevPreview}
              className={cn(
                "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200",
                devPreviewUnlocked
                  ? "border-emerald-300/60 bg-emerald-500"
                  : "border-white/20 bg-white/12"
              )}
            >
              <span
                className={cn(
                  "inline-block h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-200",
                  devPreviewUnlocked ? "translate-x-6" : "translate-x-1"
                )}
              />
            </button>
          </div>
        </section>
      ) : null}

      {/* Secret Gifts Vault Grid */}
      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <GiftLucide className="h-4.5 w-4.5 text-[#f4c430]" />
            Your Secret Gifts
          </h2>
          <span className="text-[11px] font-semibold text-slate-400">
            {revealModeActive ? "Tap a gift to unwrap" : "Sealed until Dec 24"}
          </span>
        </div>

        {gifts.length === 0 ? (
          <GlassCard subtle className="px-5 py-8 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/12 bg-white/6">
              <GiftIcon type="gift" size={38} />
            </div>
            <p className="text-sm font-bold text-white">
              Your tree is ready for its first gift!
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Share your 9:16 card to WhatsApp Status and drop your link in your
              Bio so friends can leave secret wishes.
            </p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {gifts.map((gift, index) => {
              const giftType = (gift.giftType in GIFT_OPTION_MAP
                ? gift.giftType
                : "gift") as GiftType;
              const meta = GIFT_OPTION_MAP[giftType];
              const isOpened = revealModeActive && gift.isOpened;
              const isReadyToUnwrap = revealModeActive && !gift.isOpened;

              return (
                <motion.button
                  key={gift.id}
                  type="button"
                  onClick={() => handleGiftTap(gift)}
                  whileTap={{ scale: 0.96 }}
                  animate={
                    isReadyToUnwrap
                      ? {
                          rotate: [0, -2.5, 2.5, -1.5, 0, 0, 0],
                          y: [0, -3, 0, -1.5, 0, 0, 0],
                        }
                      : { rotate: 0, y: 0 }
                  }
                  transition={
                    isReadyToUnwrap
                      ? {
                          duration: 2.8,
                          repeat: Infinity,
                          delay: (index % 4) * 0.65,
                          ease: "easeInOut",
                        }
                      : undefined
                  }
                  className={cn(
                    "group relative flex flex-col items-center rounded-3xl border p-4 text-center backdrop-blur-md transition-all",
                    isReadyToUnwrap
                      ? "border-[#f4c430]/60 bg-gradient-to-b from-[#1a2b5c]/82 to-[#0e1938]/88 shadow-[0_0_24px_rgba(244,196,48,0.22)] hover:border-[#f4c430]"
                      : isOpened
                        ? "border-emerald-400/35 bg-[#0e1c3f]/78 hover:border-emerald-400/60"
                        : "border-white/12 bg-[#0d1836]/72 hover:border-white/25"
                  )}
                >
                  {/* Status corner badge */}
                  <span
                    className={cn(
                      "absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border",
                      isOpened
                        ? "border-emerald-400/45 bg-emerald-500/20 text-emerald-300"
                        : isReadyToUnwrap
                          ? "border-[#f4c430]/55 bg-[#f4c430]/20 text-[#fde68a]"
                          : "border-white/15 bg-white/8 text-slate-400"
                    )}
                  >
                    {isOpened ? (
                      <Check className="h-3 w-3 stroke-[2.8]" />
                    ) : isReadyToUnwrap ? (
                      <Unlock className="h-3 w-3" />
                    ) : (
                      <Lock className="h-3 w-3" />
                    )}
                  </span>

                  <div
                    className="mb-2 mt-1 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5"
                    style={{ filter: `drop-shadow(0 6px 12px ${meta.glow})` }}
                  >
                    <GiftIcon type={giftType} size={42} />
                  </div>

                  <p className="text-xs font-bold text-white">{meta.label}</p>

                  {isOpened ? (
                    <>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-300">
                        &ldquo;{gift.message}&rdquo;
                      </p>
                      {gift.guessedSender ? (
                        <span className="mt-2 inline-block max-w-full truncate rounded-full border border-[#f4c430]/35 bg-[#f4c430]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#fde68a]">
                          Guess: {gift.guessedSender}
                        </span>
                      ) : null}
                    </>
                  ) : (
                    <span
                      className={cn(
                        "mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                        isReadyToUnwrap
                          ? "bg-[#f4c430]/20 text-[#fde68a]"
                          : "bg-white/8 text-slate-400"
                      )}
                    >
                      {isReadyToUnwrap ? "Tap to Unwrap ✨" : "Locked"}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}
      </section>

      <BrandFooter />

      {/* One-time Facebook Soft Gate Modal */}
      <SoftGateModal
        open={Boolean(pendingGiftForGate)}
        onUnlock={handleSoftGateUnlock}
        onClose={() => setPendingGiftForGate(null)}
      />

      {/* Gift Unwrap & Reveal Modal */}
      <UnwrapGiftModal
        gift={activeGift}
        playUnwrapAnimation={animateUnwrap}
        sharing={sharingReveal}
        onClose={() => setActiveGift(null)}
        onSaveGuess={handleSaveGuess}
        onShareReveal={handleShareRevealCard}
      />

      {/* Ready-to-Share WhatsApp Status Sheet (preserves fresh user gesture for native share + wa.me fallback) */}
      {readyStatusShare ? (
        <div
          className="fixed inset-0 z-[65] flex items-end justify-center p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Share to WhatsApp Status"
        >
          <div
            onClick={closeReadyStatusShare}
            className="absolute inset-0 bg-[#040814]/80 backdrop-blur-md"
          />
          <div className="glass-card relative z-10 max-h-[92dvh] w-full max-w-[404px] overflow-y-auto rounded-t-[32px] border-[#f4c430]/35 bg-[#0e1a3a]/98 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-center sm:rounded-[32px]">
            <button
              type="button"
              onClick={closeReadyStatusShare}
              aria-label="Close share sheet"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-display text-xl font-bold text-white">
              {readyStatusShare.isVideo
                ? "Your Snowing Status Video is Ready!"
                : "Your 9:16 Status Card is Ready!"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {readyStatusShare.canNativeShare
                ? "Tap below → pick WhatsApp → My Status to post it."
                : "Saved to your device — open WhatsApp → Updates → My Status to post."}
            </p>

            {/* Preview (animated video or crisp 9:16 image) */}
            <div className="mx-auto my-4 w-[184px] overflow-hidden rounded-2xl border border-[#f4c430]/35 shadow-xl">
              {readyStatusShare.isVideo ? (
                <video
                  src={readyStatusShare.previewUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="aspect-[9/16] w-full object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={readyStatusShare.previewUrl}
                  alt="9:16 WhatsApp Status preview"
                  className="aspect-[9/16] w-full object-cover"
                />
              )}
            </div>

            <div className="space-y-2.5">
              {readyStatusShare.canNativeShare ? (
                <Button
                  type="button"
                  variant="festive"
                  size="lg"
                  className="w-full"
                  onClick={async () => {
                    const res = await shareCachedStatusFile({
                      blob: readyStatusShare.blob,
                      filename: readyStatusShare.filename,
                      title: readyStatusShare.title,
                      text: readyStatusShare.text,
                    });
                    if (res === "shared") {
                      closeReadyStatusShare();
                      showToast("Shared! Pick WhatsApp → My Status", {
                        tone: "success",
                      });
                      window.setTimeout(() => triggerInstallPrompt(), 550);
                    } else if (res === "unsupported") {
                      downloadStatusCardBlob(
                        readyStatusShare.blob,
                        readyStatusShare.filename
                      );
                      showToast("Saved to your device!", {
                        description: "Open WhatsApp → Updates → My Status to post it.",
                        tone: "gold",
                      });
                    }
                  }}
                >
                  <Share className="h-4 w-4" />
                  {readyStatusShare.isVideo
                    ? "Share Video to WhatsApp Status"
                    : "Share Image to WhatsApp Status"}
                </Button>
              ) : null}

              {readyStatusShare.whatsappCardText || readyStatusShare.text ? (
                <a
                  href={buildWhatsAppShareUrl(
                    readyStatusShare.whatsappCardText ?? readyStatusShare.text ?? ""
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full"
                  onClick={() => {
                    window.setTimeout(() => triggerInstallPrompt(), 600);
                  }}
                >
                  <Button
                    type="button"
                    variant={readyStatusShare.canNativeShare ? "emerald" : "festive"}
                    size={readyStatusShare.canNativeShare ? "default" : "lg"}
                    className="w-full"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Share Clickable Card on WhatsApp
                  </Button>
                </a>
              ) : null}

              <Button
                type="button"
                variant={readyStatusShare.canNativeShare ? "goldOutline" : "festive"}
                size={readyStatusShare.canNativeShare ? "sm" : "lg"}
                className={readyStatusShare.canNativeShare ? "h-10 w-full text-xs" : "w-full"}
                onClick={() => {
                  downloadStatusCardBlob(
                    readyStatusShare.blob,
                    readyStatusShare.filename
                  );
                  showToast(
                    readyStatusShare.isVideo
                      ? "9:16 Snowing Video saved!"
                      : "9:16 Status Card saved!",
                    {
                      description: "Upload from your gallery to WhatsApp Status.",
                      tone: "gold",
                    }
                  );
                }}
              >
                <Download className="h-3.5 w-3.5" />
                {readyStatusShare.alreadyDownloaded
                  ? readyStatusShare.isVideo
                    ? "Save Video Again"
                    : "Save Image Again"
                  : readyStatusShare.isVideo
                    ? "Save 9:16 Snowing Video"
                    : "Save 9:16 Image to Gallery"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Offscreen 9:16 html2canvas export templates (pure inline styles, 540x960 @ 2x = 1080x1920) */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: -10000,
          top: 0,
          pointerEvents: "none",
          zIndex: -1,
        }}
      >
        <div ref={inviteCardRef}>
          <InviteStatusCard
            displayName={tree.displayName}
            username={tree.username}
            gifts={gifts}
          />
        </div>
        {revealCardState ? (
          <div ref={revealCardRef}>
            <RevealStatusCard
              displayName={tree.displayName}
              username={tree.username}
              gift={revealCardState.gift}
              guessedSender={revealCardState.guessedSender}
            />
          </div>
        ) : null}
      </div>
    </main>
  );
}
