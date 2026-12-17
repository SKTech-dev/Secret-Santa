"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, Lock } from "lucide-react";
import { GIFT_OPTION_MAP, type GiftType } from "@/lib/constants";
import type { PublicGift } from "@/lib/storage";
import { GiftIcon } from "./gift-icon";
import { cn } from "@/lib/utils";

const STRING_LIGHTS: Array<{
  cx: number;
  cy: number;
  color: string;
  delay: number;
}> = [
  { cx: 142, cy: 112, color: "#f4c430", delay: 0 },
  { cx: 162, cy: 106, color: "#e63946", delay: 0.4 },
  { cx: 178, cy: 118, color: "#34d399", delay: 0.8 },
  { cx: 120, cy: 164, color: "#e63946", delay: 0.2 },
  { cx: 146, cy: 170, color: "#f4c430", delay: 0.9 },
  { cx: 172, cy: 164, color: "#34d399", delay: 0.3 },
  { cx: 196, cy: 158, color: "#f4c430", delay: 1.1 },
  { cx: 102, cy: 222, color: "#34d399", delay: 0.5 },
  { cx: 132, cy: 230, color: "#e63946", delay: 1.2 },
  { cx: 162, cy: 226, color: "#f4c430", delay: 0.1 },
  { cx: 192, cy: 222, color: "#e63946", delay: 0.7 },
  { cx: 218, cy: 212, color: "#f4c430", delay: 1.4 },
  { cx: 82, cy: 282, color: "#f4c430", delay: 0.6 },
  { cx: 114, cy: 292, color: "#34d399", delay: 1.0 },
  { cx: 148, cy: 290, color: "#e63946", delay: 0.2 },
  { cx: 184, cy: 288, color: "#f4c430", delay: 1.3 },
  { cx: 218, cy: 280, color: "#34d399", delay: 0.4 },
  { cx: 242, cy: 272, color: "#e63946", delay: 0.9 },
];

const BG_STARS: Array<{ x: number; y: number; r: number; delay: number }> = [
  { x: 18, y: 14, r: 2.2, delay: 0.1 },
  { x: 82, y: 12, r: 2.5, delay: 0.7 },
  { x: 12, y: 38, r: 1.8, delay: 1.2 },
  { x: 89, y: 34, r: 2.0, delay: 0.3 },
  { x: 24, y: 26, r: 1.4, delay: 1.6 },
  { x: 76, y: 24, r: 1.5, delay: 0.9 },
  { x: 10, y: 62, r: 1.6, delay: 0.5 },
  { x: 92, y: 60, r: 1.9, delay: 1.4 },
];

interface ChristmasTreeProps {
  gifts: PublicGift[];
  size?: "sm" | "md" | "lg";
  popOnMount?: boolean;
  shakeKey?: number;
  revealUnlocked?: boolean;
  showOpenedBadges?: boolean;
  interactive?: boolean;
  newestGiftId?: string | null;
  onSelectGift?: (gift: PublicGift) => void;
  className?: string;
}

const MAX_VISIBLE_ORNAMENTS = 18;

export function ChristmasTree({
  gifts,
  size = "lg",
  popOnMount = false,
  shakeKey = 0,
  revealUnlocked = false,
  showOpenedBadges = false,
  interactive = true,
  newestGiftId = null,
  onSelectGift,
  className,
}: ChristmasTreeProps) {
  const visibleGifts = gifts.slice(0, MAX_VISIBLE_ORNAMENTS);
  const overflowCount = Math.max(0, gifts.length - MAX_VISIBLE_ORNAMENTS);

  const widthClass =
    size === "sm"
      ? "w-[186px]"
      : size === "md"
        ? "w-[238px]"
        : "w-[292px] sm:w-[322px]";

  const ornamentSize = size === "sm" ? 26 : size === "md" ? 30 : 34;

  return (
    <motion.div
      key={`tree-mount-${popOnMount ? "pop" : "steady"}`}
      initial={popOnMount ? { scale: 0.55, opacity: 0, y: 24 } : { scale: 0.96, opacity: 0 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={
        popOnMount
          ? { type: "spring", stiffness: 260, damping: 16, mass: 0.85 }
          : { duration: 0.45, ease: "easeOut" }
      }
      className={cn("relative mx-auto select-none", widthClass, className)}
    >
      {/* Pulsing ambient golden halo behind the tree */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.55, 0.92, 0.55], scale: [0.96, 1.05, 0.96] }}
        transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-x-[-14%] inset-y-[-6%] -z-10 rounded-full blur-2xl"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(244,196,48,0.28) 0%, rgba(16,185,129,0.16) 44%, rgba(11,19,43,0) 72%)",
        }}
      />

      {/* Twinkling starlight flecks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {BG_STARS.map((star, idx) => (
          <span
            key={idx}
            className="animate-twinkle absolute rounded-full bg-[#fef08a] shadow-[0_0_8px_#f4c430]"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.r * 2}px`,
              height: `${star.r * 2}px`,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Gentle tree shake wrapper when a newly sent gift lands */}
      <motion.div
        key={`shake-${shakeKey}`}
        animate={
          shakeKey > 0
            ? {
                rotate: [0, -2.6, 2.2, -1.4, 0.8, 0],
                scale: [1, 1.028, 0.992, 1.01, 1],
              }
            : { rotate: 0, scale: 1 }
        }
        transition={{ duration: 0.62, ease: "easeOut" }}
        style={{ transformOrigin: "50% 90%" }}
        className="relative aspect-[320/392] w-full"
      >
        <svg
          viewBox="0 0 320 392"
          fill="none"
          className="h-full w-full drop-shadow-[0_18px_28px_rgba(3,6,18,0.65)]"
          role="img"
          aria-label={`Glowing Christmas tree with ${gifts.length} ornaments`}
        >
          <defs>
            <linearGradient id="tree-tier-1" x1="160" y1="64" x2="160" y2="148" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1e8e5d" />
              <stop offset="100%" stopColor="#0c4a30" />
            </linearGradient>
            <linearGradient id="tree-tier-2" x1="160" y1="114" x2="160" y2="206" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#197d51" />
              <stop offset="100%" stopColor="#093f28" />
            </linearGradient>
            <linearGradient id="tree-tier-3" x1="160" y1="168" x2="160" y2="270" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#146d46" />
              <stop offset="100%" stopColor="#073320" />
            </linearGradient>
            <linearGradient id="tree-tier-4" x1="160" y1="226" x2="160" y2="334" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#115e3c" />
              <stop offset="100%" stopColor="#052618" />
            </linearGradient>
            <linearGradient id="tree-trunk" x1="138" y1="322" x2="182" y2="366" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7c4a27" />
              <stop offset="100%" stopColor="#3e220f" />
            </linearGradient>
            <linearGradient id="tree-star-top" x1="142" y1="14" x2="178" y2="66" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff9db" />
              <stop offset="48%" stopColor="#f4c430" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <radialGradient id="snow-mound" cx="50%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.92" />
              <stop offset="70%" stopColor="#cbd5e1" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0b132b" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="top-star-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#f4c430" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft snow drift mound */}
          <ellipse cx="160" cy="366" rx="116" ry="22" fill="url(#snow-mound)" />
          <ellipse cx="160" cy="362" rx="46" ry="7" fill="rgba(5,10,24,0.45)" />

          {/* Wooden trunk */}
          <path d="M142 322H178L182 362C171 366 149 366 138 362L142 322Z" fill="url(#tree-trunk)" />

          {/* Tier 4 (Bottom lush bough) */}
          <path
            d="M160 206L40 318C35 323 39 332 47 331C84 328 118 336 160 336C202 336 236 328 273 331C281 332 285 323 280 318L160 206Z"
            fill="url(#tree-tier-4)"
          />
          <path
            d="M48 324C86 321 120 329 160 329C200 329 234 321 272 324"
            stroke="rgba(226,232,240,0.32)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Tier 3 */}
          <path
            d="M160 154L64 256C59 261 63 269 70 268C101 264 129 272 160 272C191 272 219 264 250 268C257 269 261 261 256 256L160 154Z"
            fill="url(#tree-tier-3)"
          />
          <path
            d="M72 261C102 258 129 265 160 265C191 265 218 258 248 261"
            stroke="rgba(226,232,240,0.3)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Tier 2 */}
          <path
            d="M160 104L90 194C86 199 90 207 97 206C119 202 138 208 160 208C182 208 201 202 223 206C230 207 234 199 230 194L160 104Z"
            fill="url(#tree-tier-2)"
          />
          <path
            d="M98 199C120 196 138 201 160 201C182 201 200 196 222 199"
            stroke="rgba(226,232,240,0.3)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Tier 1 (Top crown) */}
          <path
            d="M160 56L114 138C111 144 116 150 122 148C136 144 148 148 160 148C172 148 184 144 198 148C204 150 209 144 206 138L160 56Z"
            fill="url(#tree-tier-1)"
          />

          {/* Sweeping golden tinsel garland ribbons */}
          <path
            d="M132 108C152 120 174 118 190 104"
            stroke="#f4c430"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="1 5"
            opacity="0.72"
          />
          <path
            d="M108 162C142 184 184 180 212 152"
            stroke="#fde68a"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="1 6"
            opacity="0.72"
          />
          <path
            d="M84 222C132 252 192 246 236 208"
            stroke="#f4c430"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="1 6"
            opacity="0.7"
          />
          <path
            d="M62 282C122 316 196 310 258 268"
            stroke="#fde68a"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="1 6"
            opacity="0.68"
          />

          {/* Soft string light wire lines */}
          <path d="M136 112Q160 126 184 114" stroke="rgba(255,255,255,0.22)" strokeWidth="1" fill="none" />
          <path d="M114 166Q160 184 206 158" stroke="rgba(255,255,255,0.22)" strokeWidth="1" fill="none" />
          <path d="M92 224Q160 246 226 212" stroke="rgba(255,255,255,0.22)" strokeWidth="1" fill="none" />
          <path d="M72 284Q160 310 248 272" stroke="rgba(255,255,255,0.22)" strokeWidth="1" fill="none" />

          {/* Twinkling alternating string lights */}
          {STRING_LIGHTS.map((light, i) => (
            <motion.g
              key={i}
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{
                duration: 2.1 + (i % 3) * 0.55,
                repeat: Infinity,
                delay: light.delay,
                ease: "easeInOut",
              }}
            >
              <circle cx={light.cx} cy={light.cy} r="7.5" fill={light.color} opacity="0.3" />
              <circle cx={light.cx} cy={light.cy} r="3.4" fill={light.color} />
              <circle cx={light.cx - 1} cy={light.cy - 1} r="1.1" fill="#ffffff" />
            </motion.g>
          ))}

          {/* Glowing 5-point Star Topper */}
          <motion.g
            animate={{ scale: [0.97, 1.06, 0.97], opacity: [0.9, 1, 0.9] }}
            transition={{ duration: 3.1, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "160px 42px" }}
          >
            <circle cx="160" cy="42" r="34" fill="url(#top-star-halo)" />
            <path
              d="M160 12L168.4 29.8L188 32.3L173.6 45.8L177.3 65.2L160 55.7L142.7 65.2L146.4 45.8L132 32.3L151.6 29.8L160 12Z"
              fill="url(#tree-star-top)"
              stroke="#fffbeb"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </motion.g>
        </svg>

        {/* Hanging gift ornaments overlay */}
        <div className="pointer-events-none absolute inset-0">
          {visibleGifts.map((gift, index) => {
            const giftType = (gift.giftType in GIFT_OPTION_MAP
              ? gift.giftType
              : "gift") as GiftType;
            const meta = GIFT_OPTION_MAP[giftType];
            const isNewest = newestGiftId === gift.id;
            const shouldWiggle = revealUnlocked && !gift.isOpened;

            return (
              <div
                key={gift.id}
                style={{
                  left: `${gift.posX}%`,
                  top: `${gift.posY}%`,
                  transform: "translate(-50%, -50%)",
                }}
                className="absolute"
              >
              <motion.div
                initial={
                  isNewest
                    ? { scale: 0, opacity: 0, rotate: -18 }
                    : { scale: 0.7, opacity: 0 }
                }
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 360,
                  damping: 18,
                  delay: isNewest ? 0 : Math.min(index * 0.045, 0.45),
                }}
              >
                <motion.button
                  type="button"
                  disabled={!interactive}
                  onClick={() => interactive && onSelectGift?.(gift)}
                  aria-label={`${meta.label} ornament${gift.isOpened && showOpenedBadges ? " (opened)" : ""}`}
                  style={{ transformOrigin: "50% 0%" }}
                  animate={
                    shouldWiggle
                      ? {
                          rotate: [0, -7, 7, -5, 4, 0, 0, 0],
                          y: [0, -2.5, 0, -1.5, 0, 0, 0, 0],
                        }
                      : {
                          rotate: [-4.5, 4.5, -4.5],
                        }
                  }
                  transition={
                    shouldWiggle
                      ? {
                          duration: 2.6,
                          repeat: Infinity,
                          delay: (index % 5) * 0.55,
                          ease: "easeInOut",
                        }
                      : {
                          duration: 3.4 + (index % 4) * 0.65,
                          repeat: Infinity,
                          delay: (index % 6) * 0.35,
                          ease: "easeInOut",
                        }
                  }
                  whileHover={interactive ? { scale: 1.2 } : undefined}
                  whileTap={interactive ? { scale: 0.9 } : undefined}
                  className={cn(
                    "group relative flex flex-col items-center focus:outline-none",
                    interactive ? "pointer-events-auto cursor-pointer" : "pointer-events-none"
                  )}
                >
                  {/* Tiny golden hanging string */}
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-[1.5px] rounded-full bg-gradient-to-b from-[#fde68a]/80 to-[#f4c430]"
                  />
                  {/* Ornament emblem */}
                  <span
                    className="relative flex items-center justify-center rounded-full p-0.5 transition"
                    style={{
                      filter: `drop-shadow(0 4px 10px ${meta.glow})`,
                    }}
                  >
                    <GiftIcon type={giftType} size={ornamentSize} />
                    {showOpenedBadges && gift.isOpened ? (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-[#0b132b] bg-emerald-400 text-[#0b132b] shadow">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    ) : null}
                    {showOpenedBadges && !gift.isOpened && revealUnlocked ? (
                      <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#f4c430] text-[#0b132b] shadow-[0_0_8px_#f4c430]">
                        <Lock className="h-2 w-2 stroke-[2.8]" />
                      </span>
                    ) : null}
                  </span>
                </motion.button>
              </motion.div>
              </div>
            );
          })}
        </div>

        {/* Overflow badge if more than 18 gifts */}
        {overflowCount > 0 ? (
          <div className="absolute bottom-3 right-3 rounded-full border border-[#f4c430]/50 bg-[#0b132b]/88 px-2.5 py-1 text-[11px] font-bold text-[#fde68a] shadow-lg backdrop-blur-md">
            +{overflowCount} more
          </div>
        ) : null}
      </motion.div>
    </motion.div>
  );
}

/**
 * Pure static inline-SVG Christmas tree for crisp html2canvas 9:16 exports.
 * Zero Framer Motion, zero Tailwind color classes.
 */
export function StaticStatusTreeSvg({
  gifts,
  width = 300,
}: {
  gifts: Array<{ id: string; giftType: GiftType; posX: number; posY: number }>;
  width?: number;
}) {
  const height = Math.round((width * 392) / 320);
  const visible = gifts.slice(0, 14);

  return (
    <div style={{ position: "relative", width, height, margin: "0 auto" }}>
      <svg width={width} height={height} viewBox="0 0 320 392" fill="none">
        <defs>
          <linearGradient id="st-t1" x1="160" y1="64" x2="160" y2="148" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e8e5d" />
            <stop offset="100%" stopColor="#0c4a30" />
          </linearGradient>
          <linearGradient id="st-t2" x1="160" y1="114" x2="160" y2="206" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#197d51" />
            <stop offset="100%" stopColor="#093f28" />
          </linearGradient>
          <linearGradient id="st-t3" x1="160" y1="168" x2="160" y2="270" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#146d46" />
            <stop offset="100%" stopColor="#073320" />
          </linearGradient>
          <linearGradient id="st-t4" x1="160" y1="226" x2="160" y2="334" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#115e3c" />
            <stop offset="100%" stopColor="#052618" />
          </linearGradient>
          <linearGradient id="st-star" x1="142" y1="14" x2="178" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fff9db" />
            <stop offset="48%" stopColor="#f4c430" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>

        <ellipse cx="160" cy="366" rx="112" ry="18" fill="rgba(241,245,249,0.22)" />
        <path d="M142 322H178L182 362C171 366 149 366 138 362L142 322Z" fill="#5c341a" />
        <path d="M160 206L40 318C35 323 39 332 47 331C84 328 118 336 160 336C202 336 236 328 273 331C281 332 285 323 280 318L160 206Z" fill="url(#st-t4)" />
        <path d="M160 154L64 256C59 261 63 269 70 268C101 264 129 272 160 272C191 272 219 264 250 268C257 269 261 261 256 256L160 154Z" fill="url(#st-t3)" />
        <path d="M160 104L90 194C86 199 90 207 97 206C119 202 138 208 160 208C182 208 201 202 223 206C230 207 234 199 230 194L160 104Z" fill="url(#st-t2)" />
        <path d="M160 56L114 138C111 144 116 150 122 148C136 144 148 148 160 148C172 148 184 144 198 148C204 150 209 144 206 138L160 56Z" fill="url(#st-t1)" />

        <path d="M108 162C142 184 184 180 212 152" stroke="#fde68a" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="1 6" opacity="0.78" />
        <path d="M84 222C132 252 192 246 236 208" stroke="#f4c430" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="1 6" opacity="0.78" />
        <path d="M62 282C122 316 196 310 258 268" stroke="#fde68a" strokeWidth="2.8" strokeLinecap="round" strokeDasharray="1 6" opacity="0.75" />

        {STRING_LIGHTS.map((light, i) => (
          <g key={i}>
            <circle cx={light.cx} cy={light.cy} r="7" fill={light.color} opacity="0.34" />
            <circle cx={light.cx} cy={light.cy} r="3.4" fill={light.color} />
          </g>
        ))}

        <circle cx="160" cy="42" r="28" fill="rgba(244,196,48,0.28)" />
        <path
          d="M160 12L168.4 29.8L188 32.3L173.6 45.8L177.3 65.2L160 55.7L142.7 65.2L146.4 45.8L132 32.3L151.6 29.8L160 12Z"
          fill="url(#st-star)"
          stroke="#fffbeb"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>

      {visible.map((g) => (
        <div
          key={g.id}
          style={{
            position: "absolute",
            left: `${g.posX}%`,
            top: `${g.posY}%`,
            transform: "translate(-50%, -50%)",
          }}
        >
          <GiftIcon type={g.giftType} size={32} />
        </div>
      ))}
    </div>
  );
}
